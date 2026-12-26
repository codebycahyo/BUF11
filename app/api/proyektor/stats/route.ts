import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import {
  PANITIA_COOKIE_NAME,
  PROJECTOR_COOKIE_NAME,
  verifyPanitiaSessionToken,
  verifyProjectorSessionToken,
} from "@/lib/security";
import { PROJECTOR_DAYS, type ProjectorDayId, sanitizePlainText } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  return (
    verifyPanitiaSessionToken(req.cookies.get(PANITIA_COOKIE_NAME)?.value) ||
    verifyProjectorSessionToken(req.cookies.get(PROJECTOR_COOKIE_NAME)?.value)
  );
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi PJ Kelas tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  const rawDay = (req.nextUrl.searchParams.get("day") || "hari-1").toLowerCase();
  const sessionDay: ProjectorDayId = PROJECTOR_DAYS.includes(rawDay as ProjectorDayId)
    ? (rawDay as ProjectorDayId)
    : "hari-1";
  const classLabel = sanitizePlainText(req.nextUrl.searchParams.get("kelas") || "").slice(0, 80);

  try {
    const [countRows, recentRows] = await withDb((sql) =>
      Promise.all([
        sql`
          SELECT
            COUNT(*)::INTEGER AS total_day_checkins,
            COUNT(*) FILTER (
              WHERE ${classLabel !== ""} AND LOWER(COALESCE(s.class_label, '')) = LOWER(${classLabel})
            )::INTEGER AS total_class_checkins
          FROM buf_session_checkins s
          INNER JOIN buf_attendances a ON a.pass_code = s.pass_code
          WHERE s.session_day = ${sessionDay}
        `,
        sql`
          SELECT
            s.pass_code,
            a.full_name,
            a.origin,
            s.class_label,
            s.created_at
          FROM buf_session_checkins s
          INNER JOIN buf_attendances a ON a.pass_code = s.pass_code
          WHERE s.session_day = ${sessionDay}
            AND (
              ${classLabel === ""}
              OR LOWER(COALESCE(s.class_label, '')) = LOWER(${classLabel})
            )
          ORDER BY s.created_at DESC
          LIMIT 40
        `,
      ])
    );

    const counts = (
      countRows as Array<{ total_day_checkins: number; total_class_checkins: number }>
    )[0] ?? { total_day_checkins: 0, total_class_checkins: 0 };

    return NextResponse.json(
      {
        sessionDay,
        classLabel,
        totalDayCheckins: counts.total_day_checkins,
        totalClassCheckins: counts.total_class_checkins,
        recent: recentRows as Array<{
          pass_code: string;
          full_name: string;
          origin: string;
          class_label: string | null;
          created_at: string;
        }>,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil rekap scan proyektor." },
      { status: 500 }
    );
  }
}
