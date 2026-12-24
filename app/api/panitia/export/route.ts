import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured, withDb } from "@/lib/db";
import {
  PANITIA_COOKIE_NAME,
  escapeCsvCell,
  verifyPanitiaSessionToken,
} from "@/lib/security";
import { proposalLabel, visitDayLabel } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(PANITIA_COOKIE_NAME)?.value;
  if (!verifyPanitiaSessionToken(token)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database belum terhubung." }, { status: 503 });
  }

  const exportType = req.nextUrl.searchParams.get("type") || "presensi";

  try {
    if (exportType === "kesan-pesan") {
      const rows = await withDb(
        async (sql) =>
          (await sql`
            SELECT id, full_name, origin, role, rating, message, is_featured, created_at
            FROM buf_guestbook
            ORDER BY created_at DESC
          `) as Array<{
            id: string;
            full_name: string;
            origin: string;
            role: string;
            rating: number;
            message: string;
            is_featured: boolean;
            created_at: string;
          }>
      );

      const header = [
        "ID",
        "Nama Lengkap",
        "Asal Sekolah / Kelas / Instansi",
        "Kategori",
        "Rating (1-5)",
        "Kesan & Pesan",
        "Status di Web Publik",
        "Waktu Kirim",
      ];
      const lines = [
        header.map(escapeCsvCell).join(","),
        ...rows.map((r) =>
          [
            r.id,
            r.full_name,
            r.origin,
            r.role,
            r.rating,
            r.message,
            r.is_featured ? "Ditampilkan (Anonim)" : "Hanya Panitia",
            r.created_at,
          ]
            .map(escapeCsvCell)
            .join(",")
        ),
      ];

      return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="kesan-pesan-buf11.csv"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        },
      });
    }

    if (exportType === "proposal") {
      const rows = await withDb(
        async (sql) =>
          (await sql`
            SELECT id, full_name, organization, whatsapp, proposal_type, notes, created_at
            FROM buf_proposal_leads
            ORDER BY created_at DESC
          `) as Array<{
            id: string;
            full_name: string;
            organization: string;
            whatsapp: string;
            proposal_type: string;
            notes: string | null;
            created_at: string;
          }>
      );

      const header = [
        "ID",
        "Nama Lengkap",
        "Instansi / Perusahaan",
        "WhatsApp",
        "Jenis Proposal",
        "Catatan",
        "Waktu Unduh",
      ];
      const lines = [
        header.map(escapeCsvCell).join(","),
        ...rows.map((r) =>
          [
            r.id,
            r.full_name,
            r.organization,
            r.whatsapp,
            proposalLabel(r.proposal_type),
            r.notes || "",
            r.created_at,
          ]
            .map(escapeCsvCell)
            .join(",")
        ),
      ];

      return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="pengunduh-proposal-buf11.csv"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store",
        },
      });
    }

    const rows = await withDb(
      async (sql) =>
        (await sql`
          SELECT pass_code, full_name, origin, role, visit_day, phone, interest, checked_in, checked_in_at, created_at
          FROM buf_attendances
          ORDER BY created_at DESC
        `) as Array<{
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
        }>
    );

    const header = [
      "Kode Hadir",
      "Nama Lengkap",
      "Asal Sekolah / Kelas / Instansi",
      "Kategori",
      "Hari Kehadiran",
      "WhatsApp",
      "Kampus / Jurusan Minat",
      "Status Check-in",
      "Waktu Check-in",
      "Waktu Daftar",
    ];

    const lines = [
      header.map(escapeCsvCell).join(","),
      ...rows.map((r) =>
        [
          r.pass_code,
          r.full_name,
          r.origin,
          r.role,
          visitDayLabel(r.visit_day),
          r.phone || "",
          r.interest || "",
          r.checked_in ? "Hadir" : "Terdaftar",
          r.checked_in_at || "",
          r.created_at,
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    return new NextResponse(`\uFEFF${lines.join("\r\n")}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="presensi-buf11.csv"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Gagal mengekspor data CSV." }, { status: 500 });
  }
}
