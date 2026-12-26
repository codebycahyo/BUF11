import { getUniversity } from "@/data/universities";
import { PROJECTOR_DAYS, type ProjectorDayId } from "@/lib/validation";

export type ParsedScannedQr =
  | { kind: "booth"; valid: true; slug: string; campusName: string; token: string }
  | {
      kind: "projector";
      valid: true;
      sessionDay: ProjectorDayId;
      classLabel: string;
      token: string;
    }
  | { valid: false; reason: string };

export function parseScannedQrUrl(rawText: string): ParsedScannedQr {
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
        "QR ini bukan tautan resmi BUF #11. Arahkan kamera ke Live QR booth kampus atau proyektor kelas.",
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
        "QR berasal dari situs luar BUF #11. Pindai Live QR resmi BUF #11.",
    };
  }

  const path = parsedUrl.pathname.replace(/\/+$/, "") || "/";

  // 1. Cek QR Proyektor Kelas (/presensi?sesi=...&pt=...)
  if (path === "/presensi" || path === "/register") {
    const sesi = (parsedUrl.searchParams.get("sesi") || "").trim().toLowerCase();
    const pt = (parsedUrl.searchParams.get("pt") || "").trim().toLowerCase();
    const kelas = (parsedUrl.searchParams.get("kelas") || "").trim().slice(0, 80);

    if (!pt || !PROJECTOR_DAYS.includes(sesi as ProjectorDayId)) {
      return {
        valid: false,
        reason:
          "QR ini menuju halaman presensi umum, bukan QR Live Proyektor PJ Kelas.",
      };
    }

    if (!/^[0-9a-z]{4,10}-[a-f0-9]{12}$/.test(pt)) {
      return {
        valid: false,
        reason: "Format token QR proyektor tidak valid. Bidik ulang QR di proyektor.",
      };
    }

    return {
      kind: "projector",
      valid: true,
      sessionDay: sesi as ProjectorDayId,
      classLabel: kelas,
      token: pt,
    };
  }

  // 2. Cek QR Booth Kampus (/directory/<slug>?booth=...)
  const match = /^\/directory\/([a-z0-9-]+)$/i.exec(path);
  if (!match) {
    return {
      valid: false,
      reason:
        "QR ini bukan QR stempel booth maupun QR proyektor presensi.",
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
        "QR tidak memuat token check-in booth. Pindai Live QR dari layar stand kampus.",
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
    kind: "booth",
    valid: true,
    slug: uni.slug,
    campusName: uni.name,
    token,
  };
}
