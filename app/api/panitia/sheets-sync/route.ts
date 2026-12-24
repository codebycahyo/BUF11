import { NextRequest, NextResponse } from "next/server";
import {
  buildGoogleAppsScriptTemplate,
  getGoogleSheetsWebhookSecret,
  getGoogleSheetsWebhookUrl,
  isGoogleSheetsConfigured,
  syncToGoogleSheets,
} from "@/lib/google-sheets";
import { PANITIA_COOKIE_NAME, verifyPanitiaSessionToken } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const token = req.cookies.get(PANITIA_COOKIE_NAME)?.value;
  return verifyPanitiaSessionToken(token);
}

function maskWebhookUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.length <= 48) return url;
  return `${url.slice(0, 38)}…${url.slice(-10)}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }

  const secret = getGoogleSheetsWebhookSecret();
  return NextResponse.json(
    {
      configured: isGoogleSheetsConfigured(),
      webhookUrlMasked: maskWebhookUrl(getGoogleSheetsWebhookUrl()),
      appsScriptCode: buildGoogleAppsScriptTemplate(secret),
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Sesi panitia tidak valid." }, { status: 401 });
  }

  if (!isGoogleSheetsConfigured()) {
    return NextResponse.json(
      {
        error:
          "GSHEET_WEBHOOK_URL belum terpasang di Environment Variables Vercel.",
      },
      { status: 400 }
    );
  }

  const result = await syncToGoogleSheets({
    force: true,
    reason: "manual_panitia",
  });

  if (!result.synced) {
    return NextResponse.json(
      { error: result.error || "Sinkronisasi ke Google Sheets gagal." },
      { status: 502 }
    );
  }

  return NextResponse.json(result, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
