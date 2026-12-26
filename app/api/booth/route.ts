import { after, NextRequest, NextResponse } from "next/server";
import { getUniversity } from "@/data/universities";
import { DatabaseNotConfiguredError, isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import { checkRateLimit, getClientIp, verifyLiveBoothToken } from "@/lib/security";
import {
  BOOTH_TARGET,
  PASS_CODE_REGEX,
  boothVisitSchema,
  sanitizePlainText,
} from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const rawCode = sanitizePlainText(req.nextUrl.searchParams.get("passCode") || "").toUpperCase();
  if (!PASS_CODE_REGEX.test(rawCode)) {
    return NextResponse.json({ error: "Format kode hadir tidak valid." }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      passCode: rawCode,
      exists: false,
      target: BOOTH_TARGET,
      visitedCount: 0,
      completed: false,
      visits: [],
    });
  }

  try {
    const [attRows, visitRows, sessionRows] = await withDb((sql) =>
      Promise.all([
        sql`
          SELECT pass_code, full_name, origin, role, visit_day, checked_in, created_at
          FROM buf_attendances
          WHERE pass_code = ${rawCode}
          LIMIT 1
        `,
        sql`
          SELECT campus_slug, campus_name, created_at
          FROM buf_booth_visits
          WHERE pass_code = ${rawCode}
          ORDER BY created_at ASC
        `,
        sql`
          SELECT DISTINCT session_day
          FROM buf_session_checkins
          WHERE pass_code = ${rawCode}
          ORDER BY session_day ASC
        `,
      ])
    );

    const attendeeRow = (attRows as Array<{
      pass_code: string;
      full_name: string;
      origin: string;
      role: string;
      visit_day: string;
      checked_in: boolean;
      created_at: string;
    }>)[0];
    const exists = Boolean(attendeeRow);
    const visits = (visitRows as Array<{
      campus_slug: string;
      campus_name: string;
      created_at: string;
    }>).map((r) => ({
      slug: r.campus_slug,
      name: r.campus_name,
      createdAt: r.created_at,
    }));
    const checkedInDays = (sessionRows as Array<{ session_day: string }>).map(
      (r) => r.session_day
    );

    return NextResponse.json(
      {
        passCode: rawCode,
        exists,
        attendee: attendeeRow
          ? {
              passCode: attendeeRow.pass_code,
              fullName: attendeeRow.full_name,
              origin: attendeeRow.origin,
              role: attendeeRow.role,
              visitDay: attendeeRow.visit_day,
              checkedIn: attendeeRow.checked_in,
              checkedInDays,
              createdAt: attendeeRow.created_at,
            }
          : null,
        target: BOOTH_TARGET,
        visitedCount: visits.length,
        completed: visits.length >= BOOTH_TARGET,
        visits,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat progres stempel booth." },
      { status: 500 }
    );
  }
}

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

  const parsed = boothVisitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Data scan booth tidak valid." },
      { status: 400 }
    );
  }

  const { passCode, slug, token } = parsed.data;
  const uni = getUniversity(slug);
  if (!uni) {
    return NextResponse.json({ error: "Stand kampus tidak ditemukan." }, { status: 404 });
  }

  const tokenCheck = verifyLiveBoothToken(uni.slug, token);
  if (!tokenCheck.valid) {
    return NextResponse.json(
      {
        error: tokenCheck.expired
          ? "QR Booth sudah kedaluwarsa (melebihi batas pergantian 1 menit). Pindai ulang Live QR terbaru di layar stand kampus."
          : "QR Booth tidak valid. Pindai langsung Live QR resmi yang ada di layar meja stand kampus.",
      },
      { status: 403 }
    );
  }

  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit({
      scope: "booth_visit",
      identifier: ip,
      limit: 3200,
      windowSeconds: 60,
      shards: 32,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Lalu lintas scan sedang padat. Coba sebentar lagi." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const attRows = (await withDb((sql) =>
      sql`SELECT pass_code FROM buf_attendances WHERE pass_code = ${passCode} LIMIT 1`
    )) as Array<{ pass_code: string }>;

    if (attRows.length === 0) {
      return NextResponse.json(
        {
          error:
            "Kode hadir tidak ditemukan. Pastikan kamu sudah mengisi presensi terlebih dahulu di halaman /presensi.",
        },
        { status: 404 }
      );
    }

    const inserted = (await withDb((sql) =>
      sql`
        INSERT INTO buf_booth_visits (pass_code, campus_slug, campus_name)
        VALUES (${passCode}, ${uni.slug}, ${uni.name})
        ON CONFLICT (pass_code, campus_slug) DO NOTHING
        RETURNING id
      `
    )) as Array<{ id: string }>;

    const visitRows = (await withDb((sql) =>
      sql`
        SELECT campus_slug, campus_name, created_at
        FROM buf_booth_visits
        WHERE pass_code = ${passCode}
        ORDER BY created_at ASC
      `
    )) as Array<{
      campus_slug: string;
      campus_name: string;
      created_at: string;
    }>;

    const visits = visitRows.map((r) => ({
      slug: r.campus_slug,
      name: r.campus_name,
      createdAt: r.created_at,
    }));

    if (inserted.length > 0) {
      after(() => syncToGoogleSheets({ reason: "scan_booth" }).catch(() => {}));
    }

    const alreadyVisited = inserted.length === 0;
    return NextResponse.json(
      {
        recorded: !alreadyVisited,
        alreadyVisited,
        error: alreadyVisited
          ? `Scan gagal: Anda sudah mengunjungi booth ${uni.name} sebelumnya.`
          : undefined,
        campusName: uni.name,
        target: BOOTH_TARGET,
        visitedCount: visits.length,
        completed: visits.length >= BOOTH_TARGET,
        visits,
      },
      { status: alreadyVisited ? 409 : 201 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json(
      { error: "Gagal mencatat kunjungan booth. Coba sebentar lagi." },
      { status: 500 }
    );
  }
}
