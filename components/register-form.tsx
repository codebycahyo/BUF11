"use client";

import { useState } from "react";
import { CheckCircle2, ArrowRight, Copy, Check } from "lucide-react";
import { site } from "@/lib/site";
import {
  buildPanitiaMessage,
  panitiaDisplayPhone,
  panitiaWaUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const roles = [
  "Siswa Kelas XII SMAN 1 Bambanglipuro",
  "Siswa Kelas X / XI SMAN 1 Bambanglipuro",
  "Peserta Eksternal (Hari ke-2)",
  "Perwakilan Perguruan Tinggi",
  "Calon Sponsor / Mitra",
] as const;

type FieldErrors = { name?: string; origin?: string };

type CopyKind = "message" | "phone" | null;

export function RegisterForm() {
  const [role, setRole] = useState<(typeof roles)[number]>(roles[0]);
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState<CopyKind>(null);

  const waMessage = buildPanitiaMessage({ name, role, origin });
  const waHref = panitiaWaUrl(waMessage);

  async function copyText(text: string, kind: CopyKind) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2500);
    } catch {
      /* clipboard blocked — user can select from preview */
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy || submitted) return;

    const trimmedName = name.trim();
    const trimmedOrigin = origin.trim();
    const next: FieldErrors = {};
    if (trimmedName.length < 2) {
      next.name = "Tulis nama lengkap (minimal 2 karakter).";
    }
    if (trimmedOrigin.length < 2) {
      next.origin = "Tulis asal sekolah atau instansi (minimal 2 karakter).";
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setIsBusy(true);
    setName(trimmedName);
    setOrigin(trimmedOrigin);
    window.setTimeout(() => {
      setSubmitted(true);
      setIsBusy(false);
    }, 280);
  }

  if (submitted) {
    return (
      <div className="rounded-lg border border-line bg-white p-8 text-center shadow-soft sm:p-10">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream text-ink">
          <CheckCircle2 className="h-8 w-8" aria-hidden />
        </div>
        <h3 className="mt-5 font-display text-2xl font-semibold text-ink">
          Kirim lewat WhatsApp
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-muted">
          WA tidak terbuka? Salin pesan atau nomor{" "}
          <span className="font-semibold text-ink">{panitiaDisplayPhone}</span>.
        </p>

        <p className="mt-6 text-left text-sm font-semibold text-ink">
          Pesan untuk panitia
        </p>
        <p className="mt-2 rounded-md border border-line bg-cream/60 p-4 text-left text-sm text-ink leading-relaxed">
          {waMessage}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-6 py-3 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
          >
            <span>Buka WhatsApp ({site.contacts.elvanviro.name})</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <button
            type="button"
            onClick={() => copyText(waMessage, "message")}
            className="min-h-[48px] px-5 py-3 rounded-md border border-line bg-white text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
          >
            {copied === "message" ? (
              <>
                <Check className="h-4 w-4" aria-hidden />
                Pesan tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden />
                Salin pesan
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => copyText(panitiaDisplayPhone, "phone")}
            className="min-h-[48px] px-5 py-3 rounded-md border border-line bg-cream text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 focus-ring"
          >
            {copied === "phone" ? (
              <>
                <Check className="h-4 w-4" aria-hidden />
                Nomor tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden />
                Salin nomor
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setCopied(null);
          }}
          className="mt-6 text-sm font-semibold text-ink-muted underline-offset-2 hover:text-ink hover:underline focus-ring rounded px-1"
        >
          Ubah data saya
        </button>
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
      <h2 id="reg-form-heading" className="font-display text-xl font-semibold text-ink">
        Data untuk pesan WA
      </h2>
      <p className="mt-2 mb-6 text-sm text-ink-muted">
        Tidak disimpan di web — langsung ke WhatsApp panitia.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="reg-name" className="block text-sm font-semibold text-ink mb-1.5">
            Nama lengkap
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "reg-name-error" : undefined}
            placeholder="Contoh: Budi Santoso"
            className={cn(
              "h-11 w-full rounded-md border bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring",
              errors.name ? "border-red-500/60" : "border-line/25"
            )}
          />
          {errors.name ? (
            <p id="reg-name-error" className="mt-1.5 text-xs font-medium text-red-700" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="reg-origin" className="block text-sm font-semibold text-ink mb-1.5">
            Asal sekolah / instansi
          </label>
          <input
            id="reg-origin"
            name="organization"
            type="text"
            autoComplete="organization"
            value={origin}
            onChange={(e) => {
              setOrigin(e.target.value);
              if (errors.origin) setErrors((prev) => ({ ...prev, origin: undefined }));
            }}
            aria-invalid={Boolean(errors.origin)}
            aria-describedby={errors.origin ? "reg-origin-error" : undefined}
            placeholder="Contoh: SMAN 1 Bambanglipuro"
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
        <legend className="text-sm font-semibold text-ink">Kategori pengunjung</legend>

        <div className="sm:hidden">
          <label htmlFor="reg-role" className="sr-only">
            Kategori pengunjung
          </label>
          <select
            id="reg-role"
            value={role}
            onChange={(e) => setRole(e.target.value as (typeof roles)[number])}
            className="min-h-[48px] w-full rounded-md border border-line/25 bg-white px-4 text-sm font-medium text-ink focus-ring"
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden sm:flex flex-wrap gap-2">
          {roles.map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r)}
              aria-pressed={role === r}
              className={cn(
                "min-h-[44px] rounded-md border-2 px-3.5 py-2 text-xs font-semibold transition-colors focus-ring text-left",
                role === r
                  ? "border-line bg-ink text-white"
                  : "border-line bg-cream/40 text-ink hover:border-ink/35"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isBusy}
        aria-busy={isBusy}
        className="mt-8 btn-primary w-full disabled:opacity-60 disabled:pointer-events-none"
      >
        <span>{isBusy ? "Sebentar…" : "Buka WhatsApp"}</span>
        {!isBusy ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
      </button>
    </form>
  );
}
