import { createHash } from "node:crypto";
import { isDatabaseConfigured } from "@/lib/db";
import { buildSpreadsheetTabs, fetchFullReportDataset } from "@/lib/report-data";
import { checkRateLimit } from "@/lib/security";

export function getGoogleSheetsWebhookUrl(): string | null {
  const raw = process.env.GSHEET_WEBHOOK_URL?.trim();
  if (!raw) return null;
  if (!/^https:\/\/[a-z0-9.-]+/i.test(raw)) return null;
  return raw;
}

export function isGoogleSheetsConfigured(): boolean {
  return getGoogleSheetsWebhookUrl() !== null;
}

export function getGoogleSheetsWebhookSecret(): string {
  const explicit = process.env.GSHEET_WEBHOOK_SECRET?.trim();
  if (explicit && explicit.length >= 8) return explicit;
  const base =
    process.env.PANITIA_SESSION_SECRET?.trim() ||
    process.env.PANITIA_PIN?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    "buf11-gsheet-fallback";
  return createHash("sha256")
    .update(`buf11-gsheet:${base}`)
    .digest("hex")
    .slice(0, 24);
}

export function buildGoogleAppsScriptTemplate(secret: string): string {
  return `// Google Apps Script Web App untuk Sinkronisasi Otomatis Spreadsheet BUF #11
// Cara pasang (1x saja):
// 1. Buka Google Sheet milik panitia -> menu Ekstensi (Extensions) -> Apps Script
// 2. Hapus kode lama, tempel seluruh kode ini, lalu simpan (Ctrl+S)
// 3. Klik Terapkan (Deploy) -> Deployment baru (New deployment) -> jenis: Aplikasi Web (Web app)
// 4. Jalankan sebagai: Saya (Me) | Yang memiliki akses: Siapa saja (Anyone) -> klik Terapkan & Izinkan akses
// 5. Salin URL Web App (/exec) ke Environment Variable Vercel: GSHEET_WEBHOOK_URL

const BUF11_SYNC_SECRET = "${secret}";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    if (payload.secret !== BUF11_SYNC_SECRET) {
      return jsonOut({ ok: false, error: "Secret tidak cocok." });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tabs = Array.isArray(payload.tabs) ? payload.tabs : [];
    const updatedSheets = [];

    for (let i = 0; i < tabs.length; i++) {
      const tab = tabs[i];
      if (!tab || !tab.name) continue;
      let sheet = ss.getSheetByName(tab.name);
      if (!sheet) {
        sheet = ss.insertSheet(tab.name);
      }

      const headers = Array.isArray(tab.headers) ? tab.headers : [];
      const rows = Array.isArray(tab.rows) ? tab.rows : [];
      const allRows = headers.length > 0 ? [headers].concat(rows) : rows;

      sheet.clearContents();
      if (allRows.length > 0 && headers.length > 0) {
        sheet.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
        sheet.setFrozenRows(1);
        const headerRange = sheet.getRange(1, 1, 1, headers.length);
        headerRange.setFontWeight("bold");
        headerRange.setBackground("#18181b");
        headerRange.setFontColor("#ffffff");
        sheet.autoResizeColumns(1, headers.length);
      }
      updatedSheets.push(tab.name);
    }

    return jsonOut({
      ok: true,
      updatedSheets: updatedSheets,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
`;
}

export type SheetSyncResult = {
  synced: boolean;
  skipped?: "not_configured" | "no_database" | "cooldown";
  reason?: string;
  updatedSheets?: number;
  generatedAtWib?: string;
  error?: string;
};

export async function syncToGoogleSheets(opts?: {
  force?: boolean;
  reason?: string;
}): Promise<SheetSyncResult> {
  const webhookUrl = getGoogleSheetsWebhookUrl();
  if (!webhookUrl) {
    return { synced: false, skipped: "not_configured" };
  }
  if (!isDatabaseConfigured()) {
    return { synced: false, skipped: "no_database" };
  }

  // Cooldown 15 detik agar lonjakan 1.000+ scan bersamaan tidak menabrak limit 60 req/menit Google Sheets
  if (!opts?.force) {
    try {
      const rate = await checkRateLimit({
        scope: "gsheet_auto_sync",
        identifier: "global",
        limit: 1,
        windowSeconds: 15,
        shards: 1,
      });
      if (!rate.allowed) {
        return { synced: false, skipped: "cooldown" };
      }
    } catch {
      /* lanjut jika rate limiter terganggu */
    }
  }

  try {
    const dataset = await fetchFullReportDataset();
    const tabs = buildSpreadsheetTabs(dataset);
    const secret = getGoogleSheetsWebhookSecret();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret,
          reason: opts?.reason || "auto",
          generatedAtWib: dataset.generatedAtWib,
          summary: dataset.summary,
          tabs,
        }),
        redirect: "follow",
        signal: controller.signal,
      });

      const text = await res.text();
      if (!res.ok) {
        return {
          synced: false,
          error: `Webhook mengembalikan status ${res.status}.`,
        };
      }

      try {
        const parsed = JSON.parse(text) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          return {
            synced: false,
            error: parsed.error || "Apps Script menolak sinkronisasi.",
          };
        }
      } catch {
        /* jika HTML/teks 200 OK */
      }

      return {
        synced: true,
        reason: opts?.reason || "auto",
        updatedSheets: tabs.length,
        generatedAtWib: dataset.generatedAtWib,
      };
    } finally {
      clearTimeout(timeout);
    }
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : "Gagal menghubungi Google Sheets webhook.",
    };
  }
}
