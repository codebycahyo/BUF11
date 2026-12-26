import { after, NextRequest, NextResponse } from "next/server";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  checkRateLimit,
  getClientIp,
  verifyLiveProjectorToken,
} from "@/lib/security";
import { projectorCheckInSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum terhubung." },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = projectorCheckInSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data QR proyektor tidak valid." },
      { status: 400 }
    );
  }

  const { passCode, sessionDay, classLabel, token } = parsed.data;
  const check = verifyLiveProjectorToken(sessionDay, classLabel, token);
  if (!check.valid) {
    return NextResponse.json(
      {
        error: check.expired
          ? "QR Proyektor sudah kedaluwarsa (melebihi 1–2 menit). Bidik ulang Live QR terbaru di proyektor kelas."
          : "QR Proyektor tidak valid. Pindai langsung Live QR resmi yang tampil di proyektor.",
      },
      { status: 403 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "proyektor_checkin",
      identifier: ip,
      limit: 600,
      windowSeconds: 60,
      shards: 16,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas presensi sedang padat. Tunggu beberapa detik." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const attRows = (await withDb((sql) =>
      sql`
        SELECT pass_code, full_name, origin, visit_day
        FROM buf_attendances
        WHERE pass_code = ${passCode}
        LIMIT 1
      `
    )) as Array<{ pass_code: string; full_name: string; origin: string; visit_day: string }>;

    if (attRows.length === 0) {
      return NextResponse.json(
        {
          error:
            "Kode hadir tidak ditemukan. Isi presensi terlebih dahulu agar E-Pass terdaftar.",
        },
        { status: 404 }
      );
    }

    const attendee = attRows[0];

    const inserted = (await withDb(async (sql) => {
      const ins = (await sql`
        INSERT INTO buf_session_checkins (pass_code, session_day, class_label, source)
        VALUES (${passCode}, ${sessionDay}, ${classLabel || null}, 'proyektor')
        ON CONFLICT (pass_code, session_day) DO NOTHING
        RETURNING id
      `) as Array<{ id: string }>;

      await sql`
        UPDATE buf_attendances
        SET
          checked_in = TRUE,
          checked_in_at = COALESCE(checked_in_at, NOW()),
          visit_day = CASE
            WHEN visit_day IN ('hari-1', 'hari-2') AND visit_day <> ${sessionDay}
              THEN 'keduanya'
            ELSE visit_day
          END
        WHERE pass_code = ${passCode}
      `;

      return ins;
    })) as Array<{ id: string }>;

    if (inserted.length > 0) {
      after(() => syncToGoogleSheets({ reason: "checkin_proyektor" }).catch(() => {}));
    }

    return NextResponse.json(
      {
        recorded: inserted.length > 0,
        alreadyCheckedIn: inserted.length === 0,
        passCode: attendee.pass_code,
        fullName: attendee.full_name,
        origin: attendee.origin,
        sessionDay,
        classLabel,
      },
      { status: inserted.length > 0 ? 201 : 200 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Gagal mencatat presensi sesi proyektor." },
      { status: 500 }
    );
  }
}
