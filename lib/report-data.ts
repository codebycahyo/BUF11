import { universities } from "@/data/universities";
import { withDb } from "@/lib/db";
import { sanitizeSpreadsheetText } from "@/lib/security";
import {
  ATTENDANCE_ROLES,
  BOOTH_TARGET,
  proposalLabel,
  visitDayLabel,
} from "@/lib/validation";

export type ReportAttendanceRow = {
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
  booth_count: number;
  visited_booths: string;
};

export type ReportBoothRankRow = {
  id: number;
  slug: string;
  name: string;
  category: string;
  monogram: string;
  visits: number;
};

export type ReportProposalRow = {
  id: string;
  full_name: string;
  organization: string;
  whatsapp: string;
  proposal_type: string;
  notes: string | null;
  created_at: string;
};

export type ReportGuestbookRow = {
  id: string;
  rating: number;
  message: string;
  is_featured: boolean;
  created_at: string;
};

export type ReportRecentBoothVisit = {
  pass_code: string;
  full_name: string;
  origin: string;
  campus_slug: string;
  campus_name: string;
  created_at: string;
};

export type RoleSummaryItem = {
  role: string;
  sheetName: string;
  count: number;
  checkedIn: number;
};

export type FullReportDataset = {
  generatedAt: string;
  generatedAtWib: string;
  boothTarget: number;
  summary: {
    totalRegistered: number;
    totalCheckedIn: number;
    day1Total: number;
    day2Total: number;
    hari1Only: number;
    hari2Only: number;
    keduanyaCount: number;
    externalCount: number;
    boothVisitsCount: number;
    boothCompletedCount: number;
    proposalCount: number;
    guestbookCount: number;
    guestbookFeaturedCount: number;
    averageRating: number;
  };
  byRole: RoleSummaryItem[];
  attendances: ReportAttendanceRow[];
  boothRanking: ReportBoothRankRow[];
  proposals: ReportProposalRow[];
  guestbook: ReportGuestbookRow[];
  recentBoothVisits: ReportRecentBoothVisit[];
};

export type SpreadsheetTabData = {
  name: string;
  headers: string[];
  rows: Array<Array<string | number>>;
};

const ROLE_SHEET_NAMES: Record<string, string> = {
  "Siswa Kelas XII SMAN 1 Bambanglipuro": "Siswa Kelas XII",
  "Siswa Kelas X / XI SMAN 1 Bambanglipuro": "Siswa Kelas X-XI",
  "Peserta Eksternal (Hari ke-2)": "Tamu Eksternal",
  "Perwakilan Perguruan Tinggi": "Perwakilan Kampus",
  "Calon Sponsor / Mitra": "Calon Sponsor",
};

export function formatWibTime(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function cellText(v: unknown): string {
  return sanitizeSpreadsheetText(v);
}

export async function fetchFullReportDataset(): Promise<FullReportDataset> {
  const [rawAttendances, rawBoothCounts, rawProposals, rawGuestbook, rawRecentScans] =
    await withDb((sql) =>
      Promise.all([
        sql`
          SELECT
            a.pass_code,
            a.full_name,
            a.origin,
            a.role,
            a.visit_day,
            a.phone,
            a.interest,
            a.checked_in,
            a.checked_in_at,
            a.created_at,
            COUNT(b.id)::INTEGER AS booth_count,
            COALESCE(STRING_AGG(b.campus_name, ' | ' ORDER BY b.created_at), '') AS visited_booths
          FROM buf_attendances a
          LEFT JOIN buf_booth_visits b ON b.pass_code = a.pass_code
          GROUP BY a.id
          ORDER BY a.created_at DESC
        `,
        sql`
          SELECT v.campus_slug, COUNT(*)::INTEGER AS visits
          FROM buf_booth_visits v
          INNER JOIN buf_attendances a ON a.pass_code = v.pass_code
          GROUP BY v.campus_slug
        `,
        sql`
          SELECT id, full_name, organization, whatsapp, proposal_type, notes, created_at
          FROM buf_proposal_leads
          ORDER BY created_at DESC
        `,
        sql`
          SELECT id, rating, message, is_featured, created_at
          FROM buf_guestbook
          ORDER BY created_at DESC
        `,
        sql`
          SELECT
            v.pass_code,
            a.full_name,
            a.origin,
            v.campus_slug,
            v.campus_name,
            v.created_at
          FROM buf_booth_visits v
          INNER JOIN buf_attendances a ON a.pass_code = v.pass_code
          ORDER BY v.created_at DESC
          LIMIT 25
        `,
      ])
    );

  const attendances = rawAttendances as ReportAttendanceRow[];
  const proposals = rawProposals as ReportProposalRow[];
  const guestbook = rawGuestbook as ReportGuestbookRow[];
  const recentBoothVisits = rawRecentScans as ReportRecentBoothVisit[];

  const boothCountMap = new Map<string, number>();
  for (const row of rawBoothCounts as Array<{ campus_slug: string; visits: number }>) {
    boothCountMap.set(row.campus_slug, row.visits);
  }

  const boothRanking: ReportBoothRankRow[] = universities
    .map((u) => ({
      id: u.id,
      slug: u.slug,
      name: u.name,
      category: u.category,
      monogram: u.monogram,
      visits: boothCountMap.get(u.slug) ?? 0,
    }))
    .sort((a, b) => b.visits - a.visits || a.id - b.id);

  let totalCheckedIn = 0;
  let hari1Only = 0;
  let hari2Only = 0;
  let keduanyaCount = 0;
  let externalCount = 0;
  let boothVisitsCount = 0;
  let boothCompletedCount = 0;

  const roleCounts = new Map<string, { count: number; checkedIn: number }>();
  for (const r of ATTENDANCE_ROLES) {
    roleCounts.set(r, { count: 0, checkedIn: 0 });
  }

  for (const a of attendances) {
    if (a.checked_in) totalCheckedIn += 1;
    if (a.visit_day === "hari-1") hari1Only += 1;
    else if (a.visit_day === "hari-2") hari2Only += 1;
    else if (a.visit_day === "keduanya") keduanyaCount += 1;

    if (a.role === "Peserta Eksternal (Hari ke-2)") externalCount += 1;
    boothVisitsCount += a.booth_count;
    if (a.booth_count >= BOOTH_TARGET) boothCompletedCount += 1;

    const entry = roleCounts.get(a.role) ?? { count: 0, checkedIn: 0 };
    entry.count += 1;
    if (a.checked_in) entry.checkedIn += 1;
    roleCounts.set(a.role, entry);
  }

  const byRole: RoleSummaryItem[] = ATTENDANCE_ROLES.map((role) => {
    const stat = roleCounts.get(role) ?? { count: 0, checkedIn: 0 };
    return {
      role,
      sheetName: ROLE_SHEET_NAMES[role] ?? role.slice(0, 28),
      count: stat.count,
      checkedIn: stat.checkedIn,
    };
  });

  const ratingSum = guestbook.reduce((acc, item) => acc + Number(item.rating || 0), 0);
  const guestbookFeaturedCount = guestbook.filter((g) => g.is_featured).length;

  const nowIso = new Date().toISOString();

  return {
    generatedAt: nowIso,
    generatedAtWib: formatWibTime(nowIso),
    boothTarget: BOOTH_TARGET,
    summary: {
      totalRegistered: attendances.length,
      totalCheckedIn,
      day1Total: hari1Only + keduanyaCount,
      day2Total: hari2Only + keduanyaCount,
      hari1Only,
      hari2Only,
      keduanyaCount,
      externalCount,
      boothVisitsCount,
      boothCompletedCount,
      proposalCount: proposals.length,
      guestbookCount: guestbook.length,
      guestbookFeaturedCount,
      averageRating:
        guestbook.length > 0 ? Number((ratingSum / guestbook.length).toFixed(2)) : 0,
    },
    byRole,
    attendances,
    boothRanking,
    proposals,
    guestbook,
    recentBoothVisits,
  };
}

function toAttendanceRowValues(a: ReportAttendanceRow): Array<string | number> {
  return [
    cellText(a.pass_code),
    cellText(a.full_name),
    cellText(a.origin),
    cellText(a.role),
    cellText(visitDayLabel(a.visit_day)),
    cellText(a.phone || ""),
    cellText(a.interest || ""),
    a.checked_in ? "Hadir" : "Belum",
    cellText(formatWibTime(a.checked_in_at)),
    a.booth_count,
    cellText(a.visited_booths),
    cellText(formatWibTime(a.created_at)),
  ];
}

const ATTENDANCE_HEADERS = [
  "Kode Hadir",
  "Nama Lengkap",
  "Asal Sekolah / Kelas / Instansi",
  "Kategori",
  "Hari Kehadiran",
  "WhatsApp",
  "Minat Kampus / Jurusan",
  "Status Check-in",
  "Waktu Check-in (WIB)",
  "Jumlah Booth",
  "Daftar Booth Dikunjungi",
  "Waktu Daftar (WIB)",
];

export function buildSpreadsheetTabs(data: FullReportDataset): SpreadsheetTabData[] {
  const summaryRows: Array<Array<string | number>> = [
    ["Pembaruan Terakhir (WIB)", cellText(data.generatedAtWib), "Data live dari Neon Postgres"],
    ["Total Peserta Terdaftar", data.summary.totalRegistered, "Seluruh kategori presensi"],
    ["Sudah Check-in di Lokasi", data.summary.totalCheckedIn, "Verifikasi meja panitia"],
    ["Estimasi Hadir Hari 1", data.summary.day1Total, "Hari 1 + Kedua Hari"],
    ["Estimasi Hadir Hari 2", data.summary.day2Total, "Hari 2 + Kedua Hari"],
    ["Peserta Eksternal (Hari ke-2)", data.summary.externalCount, "Tamu luar sekolah"],
    ["Total Scan QR Booth", data.summary.boothVisitsCount, "Scan unik per peserta per kampus"],
    [
      `Peserta Capai ${data.boothTarget}+ Booth`,
      data.summary.boothCompletedCount,
      "Memenuhi syarat doorprize",
    ],
    ["Pengunduh Proposal PDF", data.summary.proposalCount, "Lead sponsor & perguruan tinggi"],
    ["Kesan & Pesan Masuk", data.summary.guestbookCount, `${data.summary.guestbookFeaturedCount} tampil anonim`],
    ["Rata-rata Rating Acara", data.summary.averageRating, "Skala 1.00 - 5.00"],
    ["", "", ""],
    ["--- REKAP PER KATEGORI ---", "Jumlah Terdaftar", "Sudah Check-in"],
    ...data.byRole.map((r) => [cellText(r.role), r.count, r.checkedIn]),
    ["", "", ""],
    ["--- TOP 10 BOOTH TERAMAI ---", "Kategori", "Total Scan"],
    ...data.boothRanking
      .slice(0, 10)
      .map((b, idx) => [cellText(`${idx + 1}. ${b.name}`), cellText(b.category), b.visits]),
  ];

  const categoryTabs: SpreadsheetTabData[] = ATTENDANCE_ROLES.map((role) => ({
    name: ROLE_SHEET_NAMES[role] ?? role.slice(0, 28),
    headers: ATTENDANCE_HEADERS,
    rows: data.attendances
      .filter((a) => a.role === role)
      .map(toAttendanceRowValues),
  }));

  const stampRows = data.attendances
    .filter((a) => a.booth_count > 0)
    .sort((a, b) => b.booth_count - a.booth_count || a.full_name.localeCompare(b.full_name))
    .map((a) => [
      cellText(a.pass_code),
      cellText(a.full_name),
      cellText(a.origin),
      cellText(a.role),
      a.booth_count,
      a.booth_count >= data.boothTarget ? "Lolos Doorprize" : "Proses",
      cellText(a.visited_booths),
    ]);

  return [
    {
      name: "Laporan Realtime",
      headers: ["Metrik / Kategori", "Jumlah / Nilai", "Keterangan"],
      rows: summaryRows,
    },
    {
      name: "Semua Presensi",
      headers: ATTENDANCE_HEADERS,
      rows: data.attendances.map(toAttendanceRowValues),
    },
    ...categoryTabs,
    {
      name: "Rekap 30 Booth",
      headers: ["Peringkat", "Perguruan Tinggi", "Kategori", "Total Kunjungan Scan"],
      rows: data.boothRanking.map((b, idx) => [
        idx + 1,
        cellText(b.name),
        cellText(b.category),
        b.visits,
      ]),
    },
    {
      name: "Stempel Peserta",
      headers: [
        "Kode Hadir",
        "Nama Lengkap",
        "Asal Sekolah / Kelas",
        "Kategori",
        "Jumlah Booth",
        `Status Target (${data.boothTarget} Booth)`,
        "Daftar Booth Dikunjungi",
      ],
      rows: stampRows,
    },
    {
      name: "Unduh Proposal",
      headers: [
        "ID",
        "Nama PIC",
        "Instansi / Perusahaan",
        "WhatsApp",
        "Jenis Proposal",
        "Catatan",
        "Waktu Unduh (WIB)",
      ],
      rows: data.proposals.map((p) => [
        cellText(p.id),
        cellText(p.full_name),
        cellText(p.organization),
        cellText(p.whatsapp),
        cellText(proposalLabel(p.proposal_type)),
        cellText(p.notes || ""),
        cellText(formatWibTime(p.created_at)),
      ]),
    },
    {
      name: "Kesan & Pesan",
      headers: ["ID", "Rating (1-5)", "Kesan & Pesan", "Status Tampil", "Waktu Kirim (WIB)"],
      rows: data.guestbook.map((g) => [
        cellText(g.id),
        g.rating,
        cellText(g.message),
        g.is_featured ? "Tampil (Anonim)" : "Hanya Panitia",
        cellText(formatWibTime(g.created_at)),
      ]),
    },
  ];
}
