import { z } from "zod";

export const ATTENDANCE_ROLES = [
  "Siswa Kelas XII SMAN 1 Bambanglipuro",
  "Siswa Kelas X / XI SMAN 1 Bambanglipuro",
  "Peserta Eksternal (Hari ke-2)",
  "Perwakilan Perguruan Tinggi",
  "Calon Sponsor / Mitra",
] as const;

export const VISIT_DAYS = [
  { id: "hari-1", label: "Hari 1 · Selasa, 19 Jan 2027 (Internal)" },
  { id: "hari-2", label: "Hari 2 · Rabu, 20 Jan 2027 (Umum & Eksternal)" },
  { id: "keduanya", label: "Kedua Hari (19–20 Jan 2027)" },
] as const;

export type VisitDayId = (typeof VISIT_DAYS)[number]["id"];

export const PROPOSAL_TYPES = [
  {
    id: "sponsorship",
    label: "Proposal Sponsorship BUF #11",
    description: "Paket kemitraan Diamond hingga Bronze, benefit logo, & eksposur acara.",
    filename: "Proposal-Sponsorship-BUF11.pdf",
  },
  {
    id: "kampus",
    label: "Undangan & Panduan Perguruan Tinggi",
    description: "Informasi teknis stand kampus, jadwal 19–20 Jan 2027, & profil peserta.",
    filename: "Proposal-Kampus-BUF11.pdf",
  },
] as const;

export type ProposalTypeId = (typeof PROPOSAL_TYPES)[number]["id"];

export function sanitizePlainText(value: string): string {
  return value
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeWhatsapp(raw: string): string {
  const cleaned = raw.replace(/[^\d+]/g, "").trim();
  if (!cleaned) return "";
  if (cleaned.startsWith("0")) {
    return `+62${cleaned.slice(1)}`;
  }
  if (cleaned.startsWith("62")) {
    return `+${cleaned}`;
  }
  return cleaned;
}

const cleanTextField = (min: number, max: number, label: string) =>
  z
    .string({ error: `${label} wajib diisi.` })
    .transform(sanitizePlainText)
    .refine((v) => v.length >= min, `${label} minimal ${min} karakter.`)
    .refine((v) => v.length <= max, `${label} maksimal ${max} karakter.`);

const optionalTextField = (max: number, label: string) =>
  z
    .string()
    .optional()
    .default("")
    .transform(sanitizePlainText)
    .refine((v) => v.length <= max, `${label} maksimal ${max} karakter.`);

export const attendanceSchema = z.object({
  fullName: cleanTextField(2, 100, "Nama lengkap"),
  origin: cleanTextField(2, 140, "Asal sekolah, kelas, atau instansi"),
  role: z.enum(ATTENDANCE_ROLES, {
    error: "Kategori pengunjung tidak valid.",
  }),
  visitDay: z
    .enum(["belum", "hari-1", "hari-2", "keduanya"])
    .optional()
    .default("belum"),
  projectorSessionDay: z.enum(["hari-1", "hari-2"]).optional(),
  phone: z
    .string()
    .optional()
    .default("")
    .transform((v) => normalizeWhatsapp(sanitizePlainText(v)))
    .refine(
      (v) => v === "" || /^\+?\d{9,16}$/.test(v),
      "Nomor WhatsApp harus berisi 9–16 digit angka."
    ),
  interest: optionalTextField(120, "Kampus / jurusan minat"),
  projectorToken: z
    .string()
    .optional()
    .default("")
    .transform((v) => sanitizePlainText(v).toLowerCase()),
  projectorClass: optionalTextField(80, "Nama kelas proyektor"),
  companyWebsite: z.string().optional().default(""),
  formOpenedAt: z.number().finite().optional(),
});

export const PROJECTOR_DAYS = ["hari-1", "hari-2"] as const;
export type ProjectorDayId = (typeof PROJECTOR_DAYS)[number];

export const projectorAuthSchema = z.object({
  pin: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .refine((v) => v.length >= 6 && v.length <= 32, "Masukkan PIN PJ Kelas dengan benar."),
});

export const projectorCheckInSchema = z.object({
  passCode: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .refine((v) => PASS_CODE_REGEX.test(v), "Format kode hadir harus seperti BUF11-XXXXXX."),
  sessionDay: z.enum(PROJECTOR_DAYS, {
    error: "Sesi hari proyektor tidak valid.",
  }),
  classLabel: optionalTextField(80, "Nama kelas"),
  token: z
    .string()
    .transform((v) => sanitizePlainText(v).toLowerCase())
    .refine(
      (v) => /^[0-9a-z]{4,10}-[a-f0-9]{12}$/.test(v),
      "Token QR proyektor tidak valid."
    ),
});

export const recoverPassSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("code"),
    passCode: z
      .string()
      .transform((v) => sanitizePlainText(v).toUpperCase())
      .refine((v) => PASS_CODE_REGEX.test(v), "Format kode hadir harus seperti BUF11-XXXXXX."),
  }),
  z.object({
    mode: z.literal("name"),
    fullName: cleanTextField(2, 100, "Nama lengkap"),
    origin: cleanTextField(2, 140, "Kelas / asal sekolah"),
  }),
]);

export const proposalLeadSchema = z.object({
  fullName: cleanTextField(2, 100, "Nama lengkap"),
  organization: cleanTextField(2, 140, "Nama perusahaan, kampus, atau instansi"),
  whatsapp: z
    .string({ error: "Nomor WhatsApp wajib diisi." })
    .transform((v) => normalizeWhatsapp(sanitizePlainText(v)))
    .refine(
      (v) => /^\+?\d{9,16}$/.test(v),
      "Nomor WhatsApp tidak valid (contoh: 081234567890)."
    ),
  proposalType: z.enum(["sponsorship", "kampus"], {
    error: "Jenis proposal tidak valid.",
  }),
  notes: optionalTextField(280, "Catatan"),
  companyWebsite: z.string().optional().default(""),
  formOpenedAt: z.number().finite().optional(),
});

export const BOOTH_TARGET = 5;

export const PASS_CODE_REGEX = /^BUF11-[A-Z0-9]{6}$/;

export const panitiaCheckInSchema = z.object({
  passCode: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .refine((v) => PASS_CODE_REGEX.test(v), "Format kode hadir tidak valid."),
  checkedIn: z.boolean(),
  sessionDay: z.enum(PROJECTOR_DAYS).optional(),
});

export const boothVisitSchema = z.object({
  passCode: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .refine(
      (v) => PASS_CODE_REGEX.test(v),
      "Format kode hadir harus seperti BUF11-XXXXXX."
    ),
  slug: z
    .string()
    .transform((v) => sanitizePlainText(v).toLowerCase())
    .refine((v) => /^[a-z0-9-]{2,80}$/.test(v), "Slug kampus tidak valid."),
  token: z
    .string()
    .transform((v) => sanitizePlainText(v).toLowerCase())
    .refine(
      (v) => /^[0-9a-z]{4,10}-[a-f0-9]{12}$/.test(v),
      "Token QR booth dinamis tidak valid."
    ),
});

export const boothAuthSchema = z.object({
  pin: z
    .string()
    .transform((v) => sanitizePlainText(v).toUpperCase())
    .refine((v) => v.length >= 6 && v.length <= 32, "Masukkan PIN Kepala Booth dengan benar."),
});

export const guestbookSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Pilih rating 1 sampai 5.")
    .max(5, "Pilih rating 1 sampai 5."),
  message: cleanTextField(5, 400, "Kesan dan pesan"),
  companyWebsite: z.string().optional().default(""),
  formOpenedAt: z.number().finite().optional(),
});

export const positiveIdSchema = z.union([
  z.number().int().positive(),
  z.string().regex(/^\d+$/, "ID tidak valid."),
]);

export const panitiaGuestbookToggleSchema = z.object({
  id: positiveIdSchema,
  isFeatured: z.boolean(),
});

export const panitiaDeleteRecordSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("attendance"),
    passCode: z
      .string()
      .transform((v) => sanitizePlainText(v).toUpperCase())
      .refine((v) => /^BUF11-[A-Z0-9]{6}$/.test(v), "Format kode hadir tidak valid."),
  }),
  z.object({
    type: z.literal("proposal"),
    id: positiveIdSchema,
  }),
]);

export function visitDayLabel(id: string): string {
  if (!id || id === "belum") return "Belum Check-in";
  return VISIT_DAYS.find((d) => d.id === id)?.label ?? id;
}

export function proposalLabel(id: string): string {
  return PROPOSAL_TYPES.find((p) => p.id === id)?.label ?? id;
}
