import { getUniversity } from "@/data/universities";

export type ParsedBoothQr =
  | { valid: true; slug: string; campusName: string; token: string }
  | { valid: false; reason: string };

export function parseScannedBoothQrUrl(rawText: string): ParsedBoothQr {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { valid: false, reason: "QR tidak terbaca." };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = trimmed.startsWith("/")
      ? new URL(trimmed, "https://buf.bamsayota.id")
      : new URL(trimmed);
  } catch {
    return {
      valid: false,
      reason:
        "QR ini bukan tautan stand BUF #11. Arahkan kamera ke Live QR resmi di layar booth kampus.",
    };
  }

  const host = parsedUrl.hostname.toLowerCase();
  const isAllowedHost =
    host === "buf.bamsayota.id" ||
    host === "www.buf.bamsayota.id" ||
    host.endsWith(".vercel.app") ||
    host === "localhost" ||
    host === "127.0.0.1";

  if (!isAllowedHost) {
    return {
      valid: false,
      reason:
        "QR berasal dari situs luar BUF #11. Pindai Live QR resmi yang tampil di layar meja booth.",
    };
  }

  const match = /^\/directory\/([a-z0-9-]+)\/?$/i.exec(parsedUrl.pathname);
  if (!match) {
    return {
      valid: false,
      reason:
        "QR ini mengarah ke halaman lain, bukan QR stempel booth. Pindai Live QR di meja stand kampus.",
    };
  }

  const slug = match[1].toLowerCase();
  const uni = getUniversity(slug);
  if (!uni) {
    return {
      valid: false,
      reason: "Kampus pada QR tidak terdaftar dalam 30 peserta BUF #11.",
    };
  }

  const token = (parsedUrl.searchParams.get("booth") || "").trim().toLowerCase();
  if (!token) {
    return {
      valid: false,
      reason:
        "QR tidak memuat token check-in booth. Pindai Live QR dari Portal Kepala Booth kampus tersebut.",
    };
  }

  if (/^[a-f0-9]{12}$/.test(token)) {
    return {
      valid: false,
      reason:
        "QR statis lama sudah dinonaktifkan. Pindai Live QR 1-menit terbaru yang tampil di layar stand kampus.",
    };
  }

  if (!/^[0-9a-z]{4,10}-[a-f0-9]{12}$/.test(token)) {
    return {
      valid: false,
      reason: "Format token QR booth tidak valid. Pindai ulang Live QR di layar booth.",
    };
  }

  return {
    valid: true,
    slug: uni.slug,
    campusName: uni.name,
    token,
  };
}
