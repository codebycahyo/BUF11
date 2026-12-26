import { after, NextRequest, NextResponse } from "next/server";
import { recordSessionCheckIn } from "@/lib/checkin-sync";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  attachDeviceCookie,
  checkRateLimit,
  getClientIp,
  resolveOrCreateDeviceId,
  verifyLiveProjectorToken,
} from "@/lib/security";
import { projectorCheckInSchema, visitDayLabel } from "@/lib/validation";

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
      limit: 3200,
      windowSeconds: 60,
      shards: 32,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas presensi sedang padat. Tunggu beberapa detik." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const attRows = (await withDb((sql) =>
      sql`
        SELECT pass_code, full_name, origin, role, visit_day, checked_in
        FROM buf_attendances
        WHERE pass_code = ${passCode}
        LIMIT 1
      `
    )) as Array<{
      pass_code: string;
      full_name: string;
      origin: string;
      role: string;
      visit_day: string;
      checked_in: boolean;
    }>;

    if (attRows.length === 0) {
      return NextResponse.json(
        {
          error:
            "Kode hadir tidak ditemukan. Isi formulir E-Pass terlebih dahulu sebelum memindai QR proyektor.",
        },
        { status: 404 }
      );
    }

    const attendee = attRows[0];
    const device = resolveOrCreateDeviceId(req);

    const outcome = await withDb((sql) =>
      recordSessionCheckIn(sql, {
        passCode,
        sessionDay,
        classLabel: classLabel || null,
        source: "proyektor",
        deviceHash: device.deviceHash,
        legacyCheckedIn: attendee.checked_in,
        legacyVisitDay: attendee.visit_day,
      })
    );

    if (!outcome.ok) {
      const blockedRes = NextResponse.json(
        { error: outcome.message, deviceBlocked: true },
        { status: 409 }
      );
      attachDeviceCookie(blockedRes, device.cookieValue);
      return blockedRes;
    }

    if (outcome.recorded) {
      after(() => syncToGoogleSheets({ reason: "checkin_proyektor" }).catch(() => {}));
    }

    const res = NextResponse.json(
      {
        recorded: outcome.recorded,
        alreadyCheckedIn: outcome.alreadyCheckedIn,
        error: outcome.alreadyCheckedIn
          ? `Presensi gagal: Anda sudah presensi pada ${visitDayLabel(sessionDay)} sebelumnya.`
          : undefined,
        passCode: attendee.pass_code,
        fullName: attendee.full_name,
        origin: attendee.origin,
        role: attendee.role,
        visitDay: outcome.visitDay,
        checkedIn: true,
        checkedInDays: outcome.checkedInDays,
        sessionDay,
        classLabel,
      },
      { status: outcome.alreadyCheckedIn ? 409 : 201 }
    );
    attachDeviceCookie(res, device.cookieValue);
    return res;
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
