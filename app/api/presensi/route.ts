import { after, NextRequest, NextResponse } from "next/server";
import {
  fetchCheckedInDays,
  recordSessionCheckIn,
} from "@/lib/checkin-sync";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  attachDeviceCookie,
  buildAttendanceDedupeKey,
  checkRateLimit,
  generatePassCode,
  getClientIp,
  isBotTrapTriggered,
  resolveOrCreateDeviceId,
  verifyLiveProjectorToken,
} from "@/lib/security";
import { attendanceSchema, type ProjectorDayId } from "@/lib/validation";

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

type AttendanceDbRow = {
  pass_code: string;
  full_name: string;
  origin: string;
  role: string;
  visit_day: string;
  checked_in: boolean;
  created_at: string;
};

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
      limit: 3200,
      windowSeconds: 60,
      shards: 32,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas presensi sedang padat. Tunggu beberapa detik lalu coba lagi." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const device = resolveOrCreateDeviceId(req);

    // Cek apakah request membawa QR proyektor (skenario siswa langsung scan QR proyektor sebelum daftar)
    const hasProjectorToken = Boolean(data.projectorToken);
    const projectorDayCandidate: ProjectorDayId | null =
      data.projectorSessionDay ??
      (data.visitDay === "hari-1" || data.visitDay === "hari-2" ? data.visitDay : null);

    let verifiedProjectorDay: ProjectorDayId | null = null;
    let projectorExpired = false;

    if (hasProjectorToken) {
      if (!projectorDayCandidate) {
        return NextResponse.json(
          { error: "Sesi hari QR proyektor tidak valid." },
          { status: 400 }
        );
      }
      const ptCheck = verifyLiveProjectorToken(
        projectorDayCandidate,
        data.projectorClass,
        data.projectorToken
      );
      if (!ptCheck.valid) {
        if (ptCheck.expired) {
          // Token proyektor sempat kedaluwarsa saat siswa mengetik form:
          // tetap terbitkan/pulihkan E-Pass agar siswa tidak perlu ketik ulang form, cukup scan 1x lagi.
          projectorExpired = true;
        } else {
          return NextResponse.json(
            {
              error: "QR Proyektor tidak valid. Scan langsung QR resmi di proyektor.",
            },
            { status: 403 }
          );
        }
      } else {
        verifiedProjectorDay = projectorDayCandidate;
      }
    }

    const dedupeKey = buildAttendanceDedupeKey(data.fullName, data.origin);
    const normalizedName = data.fullName.trim().toLowerCase();
    const normalizedOrigin = data.origin.trim().toLowerCase();

    // 1. Auto-restore: jika nama & kelas/asal sudah pernah terdaftar (misal ke-logout / ganti browser),
    // pulihkan E-Pass lama tanpa error 409 dan tanpa membuat data ganda.
    const existingRows = (await withDb((sql) =>
      sql`
        SELECT pass_code, full_name, origin, role, visit_day, checked_in, created_at
        FROM buf_attendances
        WHERE dedupe_key = ${dedupeKey}
           OR (LOWER(TRIM(full_name)) = ${normalizedName} AND LOWER(TRIM(origin)) = ${normalizedOrigin})
        ORDER BY checked_in DESC, created_at ASC
        LIMIT 1
      `
    )) as AttendanceDbRow[];

    if (existingRows.length > 0) {
      const existing = existingRows[0];
      let finalVisitDay = existing.visit_day;
      let finalCheckedIn = existing.checked_in;
      let checkedInDays = await withDb((sql) => fetchCheckedInDays(sql, existing.pass_code));
      let confirmedProjectorDay: ProjectorDayId | null = null;
      let alreadyCheckedIn = false;
      let deviceBlocked = false;
      let deviceBlockedMessage: string | null = null;

      if (verifiedProjectorDay) {
        const outcome = await withDb((sql) =>
          recordSessionCheckIn(sql, {
            passCode: existing.pass_code,
            sessionDay: verifiedProjectorDay,
            classLabel: data.projectorClass || null,
            source: "proyektor",
            deviceHash: device.deviceHash,
            legacyCheckedIn: existing.checked_in,
            legacyVisitDay: existing.visit_day,
          })
        );
        if (outcome.ok) {
          finalVisitDay = outcome.visitDay;
          finalCheckedIn = true;
          checkedInDays = outcome.checkedInDays;
          confirmedProjectorDay = verifiedProjectorDay;
          alreadyCheckedIn = outcome.alreadyCheckedIn;
          if (outcome.recorded) {
            after(() => syncToGoogleSheets({ reason: "checkin_proyektor" }).catch(() => {}));
          }
        } else {
          deviceBlocked = true;
          deviceBlockedMessage = outcome.message;
        }
      }

      const res = NextResponse.json(
        {
          passCode: existing.pass_code,
          fullName: existing.full_name,
          origin: existing.origin,
          role: existing.role,
          visitDay: finalVisitDay,
          checkedIn: finalCheckedIn,
          checkedInDays,
          restored: true,
          verifiedProjectorDay: confirmedProjectorDay,
          alreadyCheckedIn,
          projectorExpired,
          deviceBlocked,
          deviceBlockedMessage,
          createdAt: existing.created_at,
        },
        { status: 200 }
      );
      attachDeviceCookie(res, device.cookieValue);
      return res;
    }

    // 2. Peserta baru: daftar E-Pass (default visit_day = 'belum', checked_in = FALSE)
    // Status hadir baru diisi ketika QR proyektor terverifikasi & perangkat belum dipakai peserta lain hari ini.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const passCode = generatePassCode();
      try {
        const inserted = (await withDb((sql) =>
          sql`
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
              'belum',
              ${data.phone || null},
              ${data.interest || null},
              ${dedupeKey},
              FALSE,
              NULL
            )
            ON CONFLICT (dedupe_key) DO NOTHING
            RETURNING pass_code, full_name, origin, role, visit_day, checked_in, created_at
          `
        )) as AttendanceDbRow[];

        if (inserted.length === 0) {
          // Race condition: terdaftar hampir bersamaan, muat ulang untuk auto-restore
          const raceRows = (await withDb((sql) =>
            sql`
              SELECT pass_code, full_name, origin, role, visit_day, checked_in, created_at
              FROM buf_attendances
              WHERE dedupe_key = ${dedupeKey}
              LIMIT 1
            `
          )) as AttendanceDbRow[];
          if (raceRows.length > 0) {
            const existing = raceRows[0];
            const checkedInDays = await withDb((sql) => fetchCheckedInDays(sql, existing.pass_code));
            const res = NextResponse.json(
              {
                passCode: existing.pass_code,
                fullName: existing.full_name,
                origin: existing.origin,
                role: existing.role,
                visitDay: existing.visit_day,
                checkedIn: existing.checked_in,
                checkedInDays,
                restored: true,
                verifiedProjectorDay: null,
                projectorExpired,
                deviceBlocked: false,
                deviceBlockedMessage: null,
                createdAt: existing.created_at,
              },
              { status: 200 }
            );
            attachDeviceCookie(res, device.cookieValue);
            return res;
          }
          return NextResponse.json(
            { error: "Data presensi ini sudah tercatat. Coba pulihkan E-Pass kamu." },
            { status: 409 }
          );
        }

        const record = inserted[0];
        let finalVisitDay = record.visit_day;
        let finalCheckedIn = record.checked_in;
        let checkedInDays: string[] = [];
        let confirmedProjectorDay: ProjectorDayId | null = null;
        let deviceBlocked = false;
        let deviceBlockedMessage: string | null = null;

        if (verifiedProjectorDay) {
          const outcome = await withDb((sql) =>
            recordSessionCheckIn(sql, {
              passCode: record.pass_code,
              sessionDay: verifiedProjectorDay,
              classLabel: data.projectorClass || null,
              source: "proyektor",
              deviceHash: device.deviceHash,
            })
          );
          if (outcome.ok) {
            finalVisitDay = outcome.visitDay;
            finalCheckedIn = true;
            checkedInDays = outcome.checkedInDays;
            confirmedProjectorDay = verifiedProjectorDay;
          } else {
            deviceBlocked = true;
            deviceBlockedMessage = outcome.message;
          }
        }

        after(() => syncToGoogleSheets({ reason: "presensi_baru" }).catch(() => {}));
        const res = NextResponse.json(
          {
            passCode: record.pass_code,
            fullName: record.full_name,
            origin: record.origin,
            role: record.role,
            visitDay: finalVisitDay,
            checkedIn: finalCheckedIn,
            checkedInDays,
            restored: false,
            verifiedProjectorDay: confirmedProjectorDay,
            projectorExpired,
            deviceBlocked,
            deviceBlockedMessage,
            createdAt: record.created_at,
          },
          { status: 201 }
        );
        attachDeviceCookie(res, device.cookieValue);
        return res;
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
