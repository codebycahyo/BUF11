import { after, NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  buildAttendanceDedupeKey,
  checkRateLimit,
  generatePassCode,
  getClientIp,
  isBotTrapTriggered,
} from "@/lib/security";
import { attendanceSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      totalRegistered: 0,
      totalCheckedIn: 0,
    });
  }

  try {
    const rows = await withDb(
      async (sql) =>
        (await sql`
          SELECT
            COUNT(*)::INTEGER AS total_registered,
            COUNT(*) FILTER (WHERE checked_in = TRUE)::INTEGER AS total_checked_in
          FROM buf_attendances
        `) as Array<{ total_registered: number; total_checked_in: number }>
    );

    return NextResponse.json(
      {
        configured: true,
        totalRegistered: rows[0]?.total_registered ?? 0,
        totalCheckedIn: rows[0]?.total_checked_in ?? 0,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { configured: true, totalRegistered: 0, totalCheckedIn: 0 },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database presensi belum terhubung. Tambahkan DATABASE_URL (Neon Postgres) di pengaturan Vercel.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Format data permintaan tidak valid." }, { status: 400 });
  }

  const parsed = attendanceSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Periksa kembali isian formulir presensi." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (isBotTrapTriggered(data.companyWebsite, data.formOpenedAt)) {
    return NextResponse.json(
      { error: "Permintaan terdeteksi tidak wajar. Muat ulang halaman lalu coba lagi." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "presensi",
      identifier: ip,
      limit: 480,
      windowSeconds: 60,
      shards: 16,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas presensi sedang padat. Tunggu beberapa detik lalu coba lagi." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const dedupeKey = buildAttendanceDedupeKey(data.fullName, data.origin, data.visitDay);

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const passCode = generatePassCode();
      try {
        const inserted = await withDb(
          async (sql) =>
            (await sql`
              INSERT INTO buf_attendances (
                pass_code,
                full_name,
                origin,
                role,
                visit_day,
                phone,
                interest,
                dedupe_key
              )
              VALUES (
                ${passCode},
                ${data.fullName},
                ${data.origin},
                ${data.role},
                ${data.visitDay},
                ${data.phone || null},
                ${data.interest || null},
                ${dedupeKey}
              )
              ON CONFLICT (dedupe_key) DO NOTHING
              RETURNING pass_code, full_name, origin, role, visit_day, created_at
            `) as Array<{
              pass_code: string;
              full_name: string;
              origin: string;
              role: string;
              visit_day: string;
              created_at: string;
            }>
        );

        if (inserted.length === 0) {
          return NextResponse.json(
            {
              error:
                "Nama, asal instansi/kelas, dan hari kehadiran ini sudah tercatat di presensi BUF #11.",
            },
            { status: 409 }
          );
        }

        const record = inserted[0];
        after(() => syncToGoogleSheets({ reason: "presensi_baru" }).catch(() => {}));
        return NextResponse.json(
          {
            passCode: record.pass_code,
            fullName: record.full_name,
            origin: record.origin,
            role: record.role,
            visitDay: record.visit_day,
            createdAt: record.created_at,
          },
          { status: 201 }
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        if (message.includes("pass_code") && attempt < 2) {
          continue;
        }
        throw err;
      }
    }

    return NextResponse.json(
      { error: "Gagal membuat kode presensi. Silakan coba lagi." },
      { status: 500 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Terjadi gangguan pada server presensi. Silakan coba sebentar lagi." },
      { status: 500 }
    );
  }
}
