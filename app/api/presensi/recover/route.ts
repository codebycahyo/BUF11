import { NextRequest, NextResponse } from "next/server";
import { fetchCheckedInDays } from "@/lib/checkin-sync";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import {
  attachDeviceCookie,
  buildAttendanceDedupeKey,
  checkRateLimit,
  getClientIp,
  resolveOrCreateDeviceId,
} from "@/lib/security";
import { recoverPassSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RecoveredRow = {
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

  const parsed = recoverPassSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data pemulihan E-Pass tidak valid." },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "presensi_recover",
      identifier: ip,
      limit: 1600,
      windowSeconds: 60,
      shards: 16,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan pemulihan. Tunggu beberapa detik." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const data = parsed.data;
    let rows: RecoveredRow[] = [];

    if (data.mode === "code") {
      rows = (await withDb((sql) =>
        sql`
          SELECT pass_code, full_name, origin, role, visit_day, checked_in, created_at
          FROM buf_attendances
          WHERE pass_code = ${data.passCode}
          LIMIT 1
        `
      )) as RecoveredRow[];
    } else {
      const dedupeKey = buildAttendanceDedupeKey(data.fullName, data.origin);
      const normalizedName = data.fullName.trim().toLowerCase();
      const normalizedOrigin = data.origin.trim().toLowerCase();
      rows = (await withDb((sql) =>
        sql`
          SELECT pass_code, full_name, origin, role, visit_day, checked_in, created_at
          FROM buf_attendances
          WHERE dedupe_key = ${dedupeKey}
             OR (LOWER(TRIM(full_name)) = ${normalizedName} AND LOWER(TRIM(origin)) = ${normalizedOrigin})
          ORDER BY checked_in DESC, created_at ASC
          LIMIT 1
        `
      )) as RecoveredRow[];
    }

    if (rows.length === 0) {
      return NextResponse.json(
        {
          error:
            data.mode === "code"
              ? "Kode E-Pass tidak ditemukan. Periksa kembali kode atau daftar baru."
              : "Data dengan Nama dan Kelas/Asal tersebut belum terdaftar. Pastikan ejaan sama seperti saat mendaftar atau daftar baru.",
        },
        { status: 404 }
      );
    }

    const row = rows[0];
    const checkedInDays = await withDb((sql) => fetchCheckedInDays(sql, row.pass_code));
    const device = resolveOrCreateDeviceId(req);

    const res = NextResponse.json(
      {
        passCode: row.pass_code,
        fullName: row.full_name,
        origin: row.origin,
        role: row.role,
        visitDay: row.visit_day,
        checkedIn: row.checked_in,
        checkedInDays,
        createdAt: row.created_at,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    attachDeviceCookie(res, device.cookieValue);
    return res;
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Gagal memulihkan E-Pass. Coba sebentar lagi." },
      { status: 500 }
    );
  }
}
