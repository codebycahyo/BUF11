import { NextRequest, NextResponse } from "next/server";
import { getUniversity } from "@/data/universities";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import {
  BOOTH_COOKIE_NAME,
  BOOTH_ROTATE_SECONDS,
  getBoothTimeWindow,
  getBoothWindowSecondsRemaining,
  signLiveBoothToken,
  verifyBoothSessionToken,
} from "@/lib/security";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(BOOTH_COOKIE_NAME)?.value;
  const slug = verifyBoothSessionToken(token);
  const uni = slug ? getUniversity(slug) : undefined;

  if (!uni) {
    return NextResponse.json({ error: "Sesi kepala booth tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  try {
    const [statsRows, rawVisitors] = await withDb((sql) =>
      Promise.all([
        sql`
          SELECT
            COUNT(*)::INTEGER AS total_visits,
            COUNT(*) FILTER (WHERE a.visit_day IN ('hari-1', 'keduanya'))::INTEGER AS day1_visits,
            COUNT(*) FILTER (WHERE a.visit_day IN ('hari-2', 'keduanya'))::INTEGER AS day2_visits,
            COUNT(*) FILTER (WHERE a.role = 'Peserta Eksternal (Hari ke-2)')::INTEGER AS external_visits
          FROM buf_booth_visits v
          LEFT JOIN buf_attendances a ON a.pass_code = v.pass_code
          WHERE v.campus_slug = ${uni.slug}
        `,
        sql`
          SELECT
            v.pass_code,
            COALESCE(a.full_name, 'Peserta BUF #11') AS full_name,
            COALESCE(a.origin, '–') AS origin,
            COALESCE(a.role, '–') AS role,
            COALESCE(a.visit_day, 'hari-1') AS visit_day,
            v.created_at AS visited_at
          FROM buf_booth_visits v
          LEFT JOIN buf_attendances a ON a.pass_code = v.pass_code
          WHERE v.campus_slug = ${uni.slug}
          ORDER BY v.created_at DESC
          LIMIT 100
        `,
      ])
    );

    const stats = (
      statsRows as Array<{
        total_visits: number;
        day1_visits: number;
        day2_visits: number;
        external_visits: number;
      }>
    )[0] ?? {
      total_visits: 0,
      day1_visits: 0,
      day2_visits: 0,
      external_visits: 0,
    };

    const nowMs = Date.now();
    const windowIndex = getBoothTimeWindow(nowMs);
    const liveToken = signLiveBoothToken(uni.slug, windowIndex);

    return NextResponse.json(
      {
        university: {
          id: uni.id,
          slug: uni.slug,
          name: uni.name,
          category: uni.category,
          monogram: uni.monogram,
        },
        stats,
        visitors: rawVisitors as Array<{
          pass_code: string;
          full_name: string;
          origin: string;
          role: string;
          visit_day: string;
          visited_at: string;
        }>,
        liveQr: {
          qrUrl: `${site.url}/directory/${uni.slug}?booth=${liveToken}`,
          windowIndex,
          secondsRemaining: getBoothWindowSecondsRemaining(nowMs),
          rotateSeconds: BOOTH_ROTATE_SECONDS,
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data kunjungan booth." },
      { status: 500 }
    );
  }
}
