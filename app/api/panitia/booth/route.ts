import { NextRequest, NextResponse } from "next/server";
import { universities } from "@/data/universities";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import {
  PANITIA_COOKIE_NAME,
  deriveBoothPin,
  signLiveBoothToken,
  verifyPanitiaSessionToken,
} from "@/lib/security";
import { site } from "@/lib/site";
import { BOOTH_TARGET, sanitizePlainText } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const token = req.cookies.get(PANITIA_COOKIE_NAME)?.value;
  return verifyPanitiaSessionToken(token);
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  const qRaw = sanitizePlainText(req.nextUrl.searchParams.get("q") || "").slice(0, 80);
  const onlyCompleted = req.nextUrl.searchParams.get("completed") === "true";
  const qPattern = `%${qRaw}%`;

  try {
    const [rawCounts, rawParticipants] = await withDb((sql) =>
      Promise.all([
        sql`
          SELECT v.campus_slug, COUNT(*)::INTEGER AS visits
          FROM buf_booth_visits v
          INNER JOIN buf_attendances a ON a.pass_code = v.pass_code
          GROUP BY v.campus_slug
        `,
        sql`
          SELECT
            a.pass_code,
            a.full_name,
            a.origin,
            a.role,
            COUNT(b.id)::INTEGER AS booth_count,
            MAX(b.created_at) AS last_visit_at
          FROM buf_attendances a
          LEFT JOIN buf_booth_visits b ON b.pass_code = a.pass_code
          WHERE (
            ${qRaw === ""}
            OR a.full_name ILIKE ${qPattern}
            OR a.origin ILIKE ${qPattern}
            OR a.pass_code ILIKE ${qPattern}
          )
          GROUP BY a.pass_code, a.full_name, a.origin, a.role
          HAVING (NOT ${onlyCompleted} OR COUNT(b.id) >= ${BOOTH_TARGET})
          ORDER BY booth_count DESC, a.full_name ASC
          LIMIT 250
        `,
      ])
    );

    const countMap = new Map<string, number>();
    for (const row of rawCounts as Array<{ campus_slug: string; visits: number }>) {
      countMap.set(row.campus_slug, row.visits);
    }

    const booths = universities
      .map((u) => {
        const token = signLiveBoothToken(u.slug);
        return {
          id: u.id,
          slug: u.slug,
          name: u.name,
          category: u.category,
          monogram: u.monogram,
          visits: countMap.get(u.slug) ?? 0,
          boothPin: deriveBoothPin(u.slug),
          portalUrl: `${site.url}/booth`,
          qrUrl: `${site.url}/directory/${u.slug}?booth=${token}`,
        };
      })
      .sort((a, b) => b.visits - a.visits || a.id - b.id);

    const participants = (
      rawParticipants as Array<{
        pass_code: string;
        full_name: string;
        origin: string;
        role: string;
        booth_count: number;
        last_visit_at: string | null;
      }>
    ).map((p) => ({
      ...p,
      completed: p.booth_count >= BOOTH_TARGET,
    }));

    return NextResponse.json(
      {
        target: BOOTH_TARGET,
        booths,
        participants,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat rekap kunjungan booth." },
      { status: 500 }
    );
  }
}
