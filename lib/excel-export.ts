import ExcelJS from "exceljs";
import type { FullReportDataset } from "@/lib/report-data";
import { buildSpreadsheetTabs } from "@/lib/report-data";

export async function generateMultiSheetWorkbook(
  data: FullReportDataset
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Panitia Bamsayota University Fair #11";
  workbook.created = new Date(data.generatedAt);

  const tabs = buildSpreadsheetTabs(data);

  for (const tab of tabs) {
    // Excel membatasi nama sheet maks 31 karakter
    const safeSheetName = tab.name.replace(/[*?:\\/[\]]/g, " ").slice(0, 31);
    const sheet = workbook.addWorksheet(safeSheetName, {
      views: [{ state: "frozen", ySplit: 1 }],
    });

    const headerRow = sheet.addRow(tab.headers);
    headerRow.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF18181B" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "left" };
    headerRow.height = 24;

    for (const rowValues of tab.rows) {
      const added = sheet.addRow(rowValues);
      added.alignment = { vertical: "top", wrapText: true };
    }

    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: tab.headers.length },
    };

    // Hitung lebar kolom otomatis agar rapi saat dibuka di Excel / LibreOffice / Sheets
    for (let colIdx = 0; colIdx < tab.headers.length; colIdx += 1) {
      const headerLen = tab.headers[colIdx]?.length ?? 12;
      let maxLen = headerLen;
      for (const r of tab.rows.slice(0, 200)) {
        const val = r[colIdx];
        const len = String(val ?? "").length;
        if (len > maxLen) maxLen = len;
      }
      sheet.getColumn(colIdx + 1).width = Math.min(48, Math.max(14, maxLen + 4));
    }
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
