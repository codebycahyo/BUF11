import type { SqlClient } from "@/lib/db";
import type { ProjectorDayId } from "@/lib/validation";

export const DEVICE_BLOCKED_MESSAGE =
  "Perangkat ini sudah dipakai untuk check-in peserta lain pada sesi hari ini (aturan 1 HP = 1 check-in per hari). Untuk bantuan (HP rusak / tidak membawa HP), hubungi PJ Kelas atau panitia.";

export function computeVisitDay(
  checkedInDays: string[],
  legacyCheckedIn = false,
  legacyVisitDay = "belum"
): string {
  const days = new Set<string>();
  for (const d of checkedInDays) {
    if (d === "hari-1" || d === "hari-2") {
      days.add(d);
    }
  }
  if (legacyCheckedIn) {
    if (legacyVisitDay === "hari-1" || legacyVisitDay === "hari-2") {
      days.add(legacyVisitDay);
    } else if (legacyVisitDay === "keduanya") {
      days.add("hari-1");
      days.add("hari-2");
    }
  }
  if (days.has("hari-1") && days.has("hari-2")) return "keduanya";
  if (days.has("hari-1")) return "hari-1";
  if (days.has("hari-2")) return "hari-2";
  return "belum";
}

export async function fetchCheckedInDays(sql: SqlClient, passCode: string): Promise<string[]> {
  const rows = (await sql`
    SELECT DISTINCT session_day
    FROM buf_session_checkins
    WHERE pass_code = ${passCode}
    ORDER BY session_day ASC
  `) as Array<{ session_day: string }>;
  return rows.map((r) => r.session_day);
}

function getPgCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code?: unknown }).code ?? "");
  }
  return "";
}

export type SessionCheckInOutcome =
  | {
      ok: true;
      recorded: boolean;
      alreadyCheckedIn: boolean;
      visitDay: string;
      checkedInDays: string[];
    }
  | {
      ok: false;
      deviceBlocked: true;
      message: string;
    };

export async function recordSessionCheckIn(
  sql: SqlClient,
  opts: {
    passCode: string;
    sessionDay: ProjectorDayId;
    classLabel?: string | null;
    source: "proyektor" | "panitia";
    deviceHash?: string | null;
    legacyCheckedIn?: boolean;
    legacyVisitDay?: string;
  }
): Promise<SessionCheckInOutcome> {
  const {
    passCode,
    sessionDay,
    classLabel = null,
    source,
    deviceHash = null,
    legacyCheckedIn = false,
    legacyVisitDay = "belum",
  } = opts;

  if (deviceHash) {
    const deviceRows = (await sql`
      SELECT pass_code
      FROM buf_session_checkins
      WHERE session_day = ${sessionDay} AND device_hash = ${deviceHash}
      LIMIT 1
    `) as Array<{ pass_code: string }>;

    if (deviceRows.length > 0 && deviceRows[0].pass_code !== passCode) {
      return {
        ok: false,
        deviceBlocked: true,
        message: DEVICE_BLOCKED_MESSAGE,
      };
    }
  }

  let inserted: Array<{ id: string }> = [];
  try {
    inserted = (await sql`
      INSERT INTO buf_session_checkins (pass_code, session_day, class_label, source, device_hash)
      VALUES (${passCode}, ${sessionDay}, ${classLabel || null}, ${source}, ${deviceHash})
      ON CONFLICT (pass_code, session_day) DO NOTHING
      RETURNING id
    `) as Array<{ id: string }>;
  } catch (err) {
    if (getPgCode(err) === "23505" && deviceHash) {
      return {
        ok: false,
        deviceBlocked: true,
        message: DEVICE_BLOCKED_MESSAGE,
      };
    }
    throw err;
  }

  const checkedInDays = await fetchCheckedInDays(sql, passCode);
  const visitDay = computeVisitDay(checkedInDays, legacyCheckedIn, legacyVisitDay);

  await sql`
    UPDATE buf_attendances
    SET
      checked_in = TRUE,
      checked_in_at = COALESCE(checked_in_at, NOW()),
      visit_day = ${visitDay}
    WHERE pass_code = ${passCode}
  `;

  return {
    ok: true,
    recorded: inserted.length > 0,
    alreadyCheckedIn: inserted.length === 0,
    visitDay,
    checkedInDays,
  };
}
