"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ArrowRight, Copy, Check, ShieldCheck, Ticket } from "lucide-react";
import { site } from "@/lib/site";
import {
  buildPanitiaMessage,
  panitiaDisplayPhone,
  panitiaWaUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { ATTENDANCE_ROLES, VISIT_DAYS, visitDayLabel, type VisitDayId } from "@/lib/validation";
import { LocalQrCode } from "@/components/common/local-qr";

type FieldErrors = {
  fullName?: string;
  origin?: string;
  phone?: string;
};

type SubmittedPass = {
  passCode: string;
  fullName: string;
  origin: string;
  role: string;
  visitDay: string;
  createdAt: string;
};

type CopyKind = "pass" | "message" | "phone" | null;

export function RegisterForm() {
  const [role, setRole] = useState<(typeof ATTENDANCE_ROLES)[number]>(ATTENDANCE_ROLES[0]);
  const [visitDay, setVisitDay] = useState<VisitDayId>("hari-1");
  const [fullName, setFullName] = useState("");
  const [origin, setOrigin] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [formOpenedAt, setFormOpenedAt] = useState<number>(() => Date.now());

  const [submittedPass, setSubmittedPass] = useState<SubmittedPass | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState<CopyKind>(null);
  const [liveTotal, setLiveTotal] = useState<number | null>(null);

  useEffect(() => {
    setFormOpenedAt(Date.now());
    fetch("/api/presensi")
      .then((r) => r.json())
      .then((data: { configured?: boolean; totalRegistered?: number }) => {
        if (data.configured && typeof data.totalRegistered === "number") {
          setLiveTotal(data.totalRegistered);
        }
      })
      .catch(() => {});
  }, []);

  const waMessage = buildPanitiaMessage({
    name: submittedPass?.fullName || fullName,
    role: submittedPass?.role || role,
    origin: submittedPass?.origin || origin,
  });
  const waHref = panitiaWaUrl(waMessage);

  async function copyText(text: string, kind: CopyKind) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2500);
    } catch {
      /* clipboard blocked */
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy || submittedPass) return;

    const trimmedName = fullName.trim();
    const trimmedOrigin = origin.trim();
    const trimmedPhone = phone.trim();
    const next: FieldErrors = {};

    if (trimmedName.length < 2) {
      next.fullName = "Tulis nama lengkap (minimal 2 karakter).";
    }
    if (trimmedOrigin.length < 2) {
      next.origin = "Tulis kelas, asal sekolah, atau instansi (minimal 2 karakter).";
    }
    if (trimmedPhone && !/^[+\d][\d\s-]{7,18}$/.test(trimmedPhone)) {
      next.phone = "Format nomor WhatsApp tidak valid (contoh: 081234567890).";
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setServerError(null);
    setIsBusy(true);

    try {
      const res = await fetch("/api/presensi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: trimmedName,
          origin: trimmedOrigin,
          role,
          visitDay,
          phone: trimmedPhone,
          interest: interest.trim(),
          companyWebsite,
          formOpenedAt,
        }),
      });

      const payload = (await res.json()) as Partial<SubmittedPass> & { error?: string };

      if (!res.ok) {
        setServerError(payload.error || "Gagal menyimpan presensi. Silakan coba lagi.");
        setIsBusy(false);
        return;
      }

      setSubmittedPass({
        passCode: payload.passCode || "BUF11-OK",
        fullName: payload.fullName || trimmedName,
        origin: payload.origin || trimmedOrigin,
        role: payload.role || role,
        visitDay: payload.visitDay || visitDay,
        createdAt: payload.createdAt || new Date().toISOString(),
      });
      setLiveTotal((prev) => (typeof prev === "number" ? prev + 1 : null));
    } catch {
      setServerError("Koneksi gagal. Periksa jaringan internet lalu coba lagi.");
    } finally {
      setIsBusy(false);
    }
  }

  function resetForAnother() {
    setSubmittedPass(null);
    setFullName("");
    setOrigin("");
    setPhone("");
    setInterest("");
    setServerError(null);
    setCopied(null);
    setFormOpenedAt(Date.now());
  }

  if (submittedPass) {
    const checkInUrl = `${site.url}/panitia/presensi?code=${encodeURIComponent(submittedPass.passCode)}`;
    return (
      <div className="rounded-lg border border-line bg-white p-7 sm:p-10 shadow-soft">
        <div className="flex flex-col items-center text-center">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-cream text-ink border border-line/20">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
            <Ticket className="h-3.5 w-3.5" aria-hidden />
            Bukti Hadir Digital BUF #11
          </span>
          <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
            Presensi Tersimpan
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-ink-muted">
            Simpan atau tangkap layar kartu ini untuk ditunjukkan ke panitia di meja registrasi / photobooth.
          </p>
        </div>

        <div className="mt-6 rounded-lg border border-line/30 bg-cream/50 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="shrink-0 flex flex-col items-center">
            <LocalQrCode
              value={checkInUrl}
              alt={`Kode QR Bukti Hadir ${submittedPass.passCode}`}
              size={148}
              className="border border-line/20 p-2"
            />
            <button
              type="button"
              onClick={() => copyText(submittedPass.passCode, "pass")}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-ink hover:underline"
            >
              <span>{submittedPass.passCode}</span>
              {copied === "pass" ? (
                <Check className="h-3.5 w-3.5" aria-hidden />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden />
              )}
            </button>
          </div>

          <dl className="w-full space-y-2.5 text-sm">
            <div>
              <dt className="text-xs font-medium text-ink-muted">Nama Peserta</dt>
              <dd className="font-display font-semibold text-base text-ink">
                {submittedPass.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Asal Sekolah / Kelas / Instansi</dt>
              <dd className="font-semibold text-ink">{submittedPass.origin}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Kategori</dt>
              <dd className="text-ink">{submittedPass.role}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-muted">Hari Kehadiran</dt>
              <dd className="text-ink">{visitDayLabel(submittedPass.visitDay)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
          >
            <span>Tanya Panitia via WhatsApp ({site.contacts.elvanviro.name})</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => copyText(panitiaDisplayPhone, "phone")}
            className="min-h-[46px] px-4 py-2.5 rounded-md border border-line bg-cream text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
          >
            {copied === "phone" ? (
              <>
                <Check className="h-4 w-4" aria-hidden />
                Nomor disalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden />
                Salin WA Panitia
              </>
            )}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={resetForAnother}
            className="text-sm font-semibold text-ink-muted underline-offset-2 hover:text-ink hover:underline focus-ring rounded px-1"
          >
            Isi presensi untuk peserta lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-line bg-white p-7 shadow-soft sm:p-9"
      aria-labelledby="reg-form-heading"
      noValidate
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reg-form-heading" className="font-display text-xl font-semibold text-ink">
          Formulir Presensi Kehadiran
        </h2>
        {typeof liveTotal === "number" && liveTotal > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line/25 bg-cream px-3 py-1 text-xs font-semibold text-ink">
            {liveTotal.toLocaleString("id-ID")} peserta tercatat
          </span>
        ) : null}
      </div>
      <p className="mt-2 mb-6 text-sm text-ink-muted">
        Data tercatat aman ke database panitia BUF #11 dan langsung menghasilkan Bukti Hadir Digital.
      </p>

      {/* Honeypot anti-bot tersembunyi */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="reg-company-website">Jangan diisi</label>
        <input
          id="reg-company-website"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={companyWebsite}
          onChange={(e) => setCompanyWebsite(e.target.value)}
        />
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {serverError}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="block text-sm font-semibold text-ink mb-1.5">
            Nama lengkap <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-name"
            name="fullName"
            type="text"
            autoComplete="name"
            maxLength={100}
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "reg-name-error" : undefined}
            placeholder="Contoh: Budi Santoso"
            className={cn(
              "h-11 w-full rounded-md border bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring",
              errors.fullName ? "border-red-500/60" : "border-line/25"
            )}
          />
          {errors.fullName ? (
            <p id="reg-name-error" className="mt-1.5 text-xs font-medium text-red-700" role="alert">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="reg-origin" className="block text-sm font-semibold text-ink mb-1.5">
            Kelas / asal sekolah / instansi <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-origin"
            name="origin"
            type="text"
            autoComplete="organization"
            maxLength={140}
            value={origin}
            onChange={(e) => {
              setOrigin(e.target.value);
              if (errors.origin) setErrors((prev) => ({ ...prev, origin: undefined }));
            }}
            aria-invalid={Boolean(errors.origin)}
            aria-describedby={errors.origin ? "reg-origin-error" : undefined}
            placeholder="Contoh: XII-A SMANSABA / SMAN 1 Bantul"
            className={cn(
              "h-11 w-full rounded-md border bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring",
              errors.origin ? "border-red-500/60" : "border-line/25"
            )}
          />
          {errors.origin ? (
            <p id="reg-origin-error" className="mt-1.5 text-xs font-medium text-red-700" role="alert">
              {errors.origin}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink mb-2">Kategori pengunjung</legend>

        <div className="sm:hidden">
          <label htmlFor="reg-role" className="sr-only">
            Kategori pengunjung
          </label>
          <select
            id="reg-role"
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof ATTENDANCE_ROLES)[number])}
            className="min-h-[48px] w-full rounded-md border border-line/25 bg-white px-4 text-sm font-medium text-ink focus-ring"
          >
            {ATTENDANCE_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden sm:flex flex-wrap gap-2">
          {ATTENDANCE_ROLES.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r)}
              aria-pressed={role === r}
              className={cn(
                "min-h-[42px] rounded-md border-2 px-3.5 py-2 text-xs font-semibold transition-colors focus-ring text-left",
                role === r
                  ? "border-line bg-ink text-white"
                  : "border-line/30 bg-cream/40 text-ink hover:border-ink/40"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold text-ink mb-2">Hari kehadiran</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {VISIT_DAYS.map((day) => (
            <button
              type="button"
              key={day.id}
              onClick={() => setVisitDay(day.id)}
              aria-pressed={visitDay === day.id}
              className={cn(
                "min-h-[44px] rounded-md border-2 px-3 py-2 text-xs font-semibold transition-colors focus-ring text-left",
                visitDay === day.id
                  ? "border-line bg-ink text-white"
                  : "border-line/30 bg-cream/40 text-ink hover:border-ink/40"
              )}
            >
              {day.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-phone" className="block text-sm font-semibold text-ink mb-1.5">
            No. WhatsApp <span className="text-xs font-normal text-ink-muted">(opsional)</span>
          </label>
          <input
            id="reg-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "reg-phone-error" : undefined}
            placeholder="08xxxxxxxxxx"
            className={cn(
              "h-11 w-full rounded-md border bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring",
              errors.phone ? "border-red-500/60" : "border-line/25"
            )}
          />
          {errors.phone ? (
            <p id="reg-phone-error" className="mt-1.5 text-xs font-medium text-red-700" role="alert">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="reg-interest" className="block text-sm font-semibold text-ink mb-1.5">
            Kampus / jurusan minat <span className="text-xs font-normal text-ink-muted">(opsional)</span>
          </label>
          <input
            id="reg-interest"
            name="interest"
            type="text"
            maxLength={120}
            value={interest}
            onChange={(e) => setInterest(e.target.value)}
            placeholder="Contoh: UGM / Teknik Informatika"
            className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isBusy}
        aria-busy={isBusy}
        className="mt-8 btn-primary w-full disabled:opacity-60 disabled:pointer-events-none"
      >
        <span>{isBusy ? "Menyimpan presensi…" : "Simpan Presensi & Ambil Bukti Hadir"}</span>
        {!isBusy ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <span>Data dilindungi validasi ketat &amp; hanya diakses oleh panitia BUF #11.</span>
      </p>
    </form>
  );
}
