import { site } from "@/lib/site";

/** Nomor WA narahubung umum (tanpa + atau spasi). */
export const panitiaWaDigits = "628816535479";

export function buildPanitiaMessage(input: {
  name: string;
  role: string;
  origin: string;
}) {
  const name = input.name.trim() || "calon peserta";
  const origin = input.origin.trim();
  return `Halo panitia BUF #11, saya ${name} (${input.role}${origin ? `, ${origin}` : ""}). Mau konfirmasi/tanya kehadiran.`;
}

export function panitiaWaUrl(message: string) {
  return `https://wa.me/${panitiaWaDigits}?text=${encodeURIComponent(message)}`;
}

export const panitiaDisplayPhone = site.contacts.elvanviro.phone;
