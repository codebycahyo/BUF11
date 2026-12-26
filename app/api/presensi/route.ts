import { after, NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  buildAttendanceDedupeKey,
  checkRateLimit,
  generatePassCode,
  getClientIp,
  isBotTrapTriggered,
  verifyLiveProjectorToken,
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

    const hasProjectorToken = Boolean(data.projectorToken);
    let verifiedProjectorDay: "hari-1" | "hari-2" | null = null;
    if (hasProjectorToken) {
      if (data.visitDay !== "hari-1" && data.visitDay !== "hari-2") {
        return NextResponse.json(
          { error: "Sesi hari QR proyektor tidak valid." },
          { status: 400 }
        );
      }
      const ptCheck = verifyLiveProjectorToken(
        data.visitDay,
        data.projectorClass,
        data.projectorToken
      );
      if (!ptCheck.valid) {
        return NextResponse.json(
          {
            error: ptCheck.expired
              ? "QR Proyektor sudah kedaluwarsa (melebihi 1–2 menit). Scan ulang Live QR terbaru di proyektor kelas."
              : "QR Proyektor tidak valid. Scan langsung QR resmi di proyektor.",
          },
          { status: 403 }
        );
      }
      verifiedProjectorDay = data.visitDay;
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
                dedupe_key,
                checked_in,
                checked_in_at
              )
              VALUES (
                ${passCode},
                ${data.fullName},
                ${data.origin},
                ${data.role},
                ${data.visitDay},
                ${data.phone || null},
                ${data.interest || null},
                ${dedupeKey},
                ${verifiedProjectorDay !== null},
                ${verifiedProjectorDay !== null ? new Date().toISOString() : null}
              )
              ON CONFLICT (dedupe_key) DO NOTHING
              RETURNING pass_code, full_name, origin, role, visit_day, checked_in, created_at
            `) as Array<{
              pass_code: string;
              full_name: string;
              origin: string;
              role: string;
              visit_day: string;
              checked_in: boolean;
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
        if (verifiedProjectorDay) {
          await withDb((sql) =>
            sql`
              INSERT INTO buf_session_checkins (pass_code, session_day, class_label, source)
              VALUES (${record.pass_code}, ${verifiedProjectorDay}, ${data.projectorClass || null}, 'proyektor')
              ON CONFLICT (pass_code, session_day) DO NOTHING
            `
          );
        }
        after(() => syncToGoogleSheets({ reason: "presensi_baru" }).catch(() => {}));
        return NextResponse.json(
          {
            passCode: record.pass_code,
            fullName: record.full_name,
            origin: record.origin,
            role: record.role,
            visitDay: record.visit_day,
            checkedIn: record.checked_in,
            verifiedProjectorDay,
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
