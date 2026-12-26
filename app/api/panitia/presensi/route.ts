import { after, NextRequest, NextResponse } from "next/server";
import { recordSessionCheckIn } from "@/lib/checkin-sync";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import { syncToGoogleSheets } from "@/lib/google-sheets";
import {
  PANITIA_COOKIE_NAME,
  deriveProjectorPin,
  verifyPanitiaSessionToken,
} from "@/lib/security";
import { site } from "@/lib/site";
import {
  BOOTH_TARGET,
  panitiaCheckInSchema,
  panitiaDeleteRecordSchema,
  sanitizePlainText,
} from "@/lib/validation";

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
  const dayFilter = req.nextUrl.searchParams.get("day") || "all";
  const roleFilter = req.nextUrl.searchParams.get("role") || "all";
  const qPattern = `%${qRaw}%`;

  try {
    const [rawStatsRows, rawAttendanceRows, rawProposalRows] = await withDb((sql) =>
      Promise.all([
        sql`
          SELECT
            (SELECT COUNT(*)::INTEGER FROM buf_attendances) AS total_registered,
            (SELECT COUNT(*)::INTEGER FROM buf_attendances WHERE checked_in = TRUE) AS total_checked_in,
            (SELECT COUNT(*)::INTEGER FROM buf_attendances WHERE visit_day IN ('hari-1', 'keduanya')) AS day1_count,
            (SELECT COUNT(*)::INTEGER FROM buf_attendances WHERE visit_day IN ('hari-2', 'keduanya')) AS day2_count,
            (SELECT COUNT(*)::INTEGER FROM buf_attendances WHERE role = 'Peserta Eksternal (Hari ke-2)') AS external_count,
            (SELECT COUNT(*)::INTEGER FROM buf_proposal_leads) AS proposal_count,
            (SELECT COUNT(*)::INTEGER FROM buf_guestbook) AS guestbook_count,
            (SELECT COUNT(*)::INTEGER FROM buf_guestbook WHERE is_featured = TRUE) AS guestbook_featured_count,
            (SELECT COUNT(*)::INTEGER FROM buf_booth_visits v INNER JOIN buf_attendances a ON a.pass_code = v.pass_code) AS booth_visits_count,
            (SELECT COUNT(*)::INTEGER FROM (SELECT v.pass_code FROM buf_booth_visits v INNER JOIN buf_attendances a ON a.pass_code = v.pass_code GROUP BY v.pass_code HAVING COUNT(*) >= ${BOOTH_TARGET}) sub) AS booth_completed_count
        `,
        sql`
          SELECT id, pass_code, full_name, origin, role, visit_day, phone, interest, checked_in, checked_in_at, created_at
          FROM buf_attendances
          WHERE
            (${qRaw === ""} OR full_name ILIKE ${qPattern} OR origin ILIKE ${qPattern} OR pass_code ILIKE ${qPattern})
            AND (
              ${dayFilter === "all"}
              OR (${dayFilter === "belum"} AND (visit_day = 'belum' OR checked_in = FALSE))
              OR (${dayFilter !== "belum"} AND visit_day = ${dayFilter})
            )
            AND (${roleFilter === "all"} OR role = ${roleFilter})
          ORDER BY created_at DESC
          LIMIT 250
        `,
        sql`
          SELECT id, full_name, organization, whatsapp, proposal_type, notes, created_at
          FROM buf_proposal_leads
          WHERE
            (${qRaw === ""} OR full_name ILIKE ${qPattern} OR organization ILIKE ${qPattern})
          ORDER BY created_at DESC
          LIMIT 250
        `,
      ])
    );

    const statsRows = rawStatsRows as Array<{
      total_registered: number;
      total_checked_in: number;
      day1_count: number;
      day2_count: number;
      external_count: number;
      proposal_count: number;
      guestbook_count: number;
      guestbook_featured_count: number;
      booth_visits_count: number;
      booth_completed_count: number;
    }>;
    const attendanceRows = rawAttendanceRows as Array<{
      id: string;
      pass_code: string;
      full_name: string;
      origin: string;
      role: string;
      visit_day: string;
      phone: string | null;
      interest: string | null;
      checked_in: boolean;
      checked_in_at: string | null;
      created_at: string;
    }>;
    const proposalRows = rawProposalRows as Array<{
      id: string;
      full_name: string;
      organization: string;
      whatsapp: string;
      proposal_type: string;
      notes: string | null;
      created_at: string;
    }>;

    const stats = statsRows[0] ?? {
      total_registered: 0,
      total_checked_in: 0,
      day1_count: 0,
      day2_count: 0,
      external_count: 0,
      proposal_count: 0,
      guestbook_count: 0,
      guestbook_featured_count: 0,
      booth_visits_count: 0,
      booth_completed_count: 0,
    };

    return NextResponse.json(
      {
        stats,
        attendances: attendanceRows,
        proposals: proposalRows,
        projectorPin: deriveProjectorPin(),
        projectorUrl: `${site.url}/proyektor`,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil data rekap dari database. Coba segarkan lagi." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = panitiaCheckInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Kode hadir tidak valid." },
      { status: 400 }
    );
  }

  const { passCode, checkedIn, sessionDay } = parsed.data;

  try {
    const existingRows = (await withDb((sql) =>
      sql`
        SELECT pass_code, full_name, origin, role, visit_day, checked_in, checked_in_at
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
      checked_in_at: string | null;
    }>;

    if (existingRows.length === 0) {
      return NextResponse.json(
        { error: `Kode hadir ${passCode} tidak ditemukan.` },
        { status: 404 }
      );
    }

    const existing = existingRows[0];

    if (checkedIn) {
      const targetDay =
        sessionDay ??
        (existing.role === "Peserta Eksternal (Hari ke-2)" ? "hari-2" : "hari-1");

      await withDb((sql) =>
        recordSessionCheckIn(sql, {
          passCode,
          sessionDay: targetDay,
          classLabel: null,
          source: "panitia",
          deviceHash: null,
          legacyCheckedIn: existing.checked_in,
          legacyVisitDay: existing.visit_day,
        })
      );
    } else {
      await withDb(async (sql) => {
        await sql`
          DELETE FROM buf_session_checkins
          WHERE pass_code = ${passCode}
        `;
        await sql`
          UPDATE buf_attendances
          SET
            checked_in = FALSE,
            checked_in_at = NULL,
            visit_day = 'belum'
          WHERE pass_code = ${passCode}
        `;
      });
    }

    const updated = (await withDb((sql) =>
      sql`
        SELECT pass_code, full_name, origin, role, visit_day, checked_in, checked_in_at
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
      checked_in_at: string | null;
    }>;

    after(() => syncToGoogleSheets({ reason: "checkin_panitia" }).catch(() => {}));
    return NextResponse.json({ record: updated[0] });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui status check-in. Coba ulangi." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parsed = panitiaDeleteRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Parameter hapus tidak valid." },
      { status: 400 }
    );
  }

  try {
    if (parsed.data.type === "proposal") {
      const targetId = String(parsed.data.id);
      const deleted = await withDb(
        async (sql) =>
          (await sql`
            DELETE FROM buf_proposal_leads
            WHERE id = ${targetId}::BIGINT
            RETURNING id
          `) as Array<{ id: string }>
      );
      if (deleted.length === 0) {
        return NextResponse.json({ error: "Data proposal tidak ditemukan." }, { status: 404 });
      }
      return NextResponse.json({ deletedId: deleted[0].id });
    }

    const { passCode } = parsed.data;
    const deleted = await withDb(
      async (sql) =>
        (await sql`
          WITH deleted_visits AS (
            DELETE FROM buf_booth_visits
            WHERE pass_code = ${passCode}
          ),
          deleted_sessions AS (
            DELETE FROM buf_session_checkins
            WHERE pass_code = ${passCode}
          )
          DELETE FROM buf_attendances
          WHERE pass_code = ${passCode}
          RETURNING pass_code
        `) as Array<{ pass_code: string }>
    );
    if (deleted.length === 0) {
      return NextResponse.json(
        { error: `Kode hadir ${passCode} tidak ditemukan.` },
        { status: 404 }
      );
    }
    after(() => syncToGoogleSheets({ reason: "hapus_presensi" }).catch(() => {}));
    return NextResponse.json({ deletedPassCode: deleted[0].pass_code });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus data. Coba ulangi sebentar lagi." },
      { status: 500 }
    );
  }
}
