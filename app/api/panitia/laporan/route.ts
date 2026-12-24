import { NextRequest, NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { isGoogleSheetsConfigured } from "@/lib/google-sheets";
import { fetchFullReportDataset } from "@/lib/report-data";
import { PANITIA_COOKIE_NAME, verifyPanitiaSessionToken } from "@/lib/security";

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

  try {
    const dataset = await fetchFullReportDataset();
    const doorprizeWinners = dataset.attendances
      .filter((a) => a.booth_count >= dataset.boothTarget)
      .sort((a, b) => b.booth_count - a.booth_count || a.full_name.localeCompare(b.full_name))
      .slice(0, 50)
      .map((a) => ({
        passCode: a.pass_code,
        fullName: a.full_name,
        origin: a.origin,
        role: a.role,
        boothCount: a.booth_count,
      }));

    return NextResponse.json(
      {
        generatedAt: dataset.generatedAt,
        generatedAtWib: dataset.generatedAtWib,
        boothTarget: dataset.boothTarget,
        googleSheetsConfigured: isGoogleSheetsConfigured(),
        summary: dataset.summary,
        byRole: dataset.byRole,
        boothRanking: dataset.boothRanking,
        doorprizeCandidates: doorprizeWinners,
        recentBoothVisits: dataset.recentBoothVisits,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat laporan realtime." },
      { status: 500 }
    );
  }
}
