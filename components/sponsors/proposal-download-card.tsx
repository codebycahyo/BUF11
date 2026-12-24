"use client";

import { useEffect, useState } from "react";
import { Download, CheckCircle2, FileText, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PROPOSAL_TYPES, type ProposalTypeId } from "@/lib/validation";

type ProposalResult = {
  downloadUrl: string;
  filename: string;
  proposalType: ProposalTypeId;
};

export function ProposalDownloadCard() {
  const [proposalType, setProposalType] = useState<ProposalTypeId>("sponsorship");
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [notes, setNotes] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [formOpenedAt, setFormOpenedAt] = useState<number>(() => Date.now());

  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProposalResult | null>(null);

  useEffect(() => {
    setFormOpenedAt(Date.now());
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isBusy) return;

    const cleanName = fullName.trim();
    const cleanOrg = organization.trim();
    const cleanWa = whatsapp.trim();

    if (cleanName.length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (cleanOrg.length < 2) {
      setError("Nama perusahaan, kampus, atau instansi minimal 2 karakter.");
      return;
    }
    if (!/^[+\d][\d\s-]{7,18}$/.test(cleanWa)) {
      setError("Masukkan nomor WhatsApp aktif yang valid (contoh: 081234567890).");
      return;
    }

    setError(null);
    setIsBusy(true);

    try {
      const res = await fetch("/api/proposal/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: cleanName,
          organization: cleanOrg,
          whatsapp: cleanWa,
          proposalType,
          notes: notes.trim(),
          companyWebsite,
          formOpenedAt,
        }),
      });

      const data = (await res.json()) as Partial<ProposalResult> & { error?: string };
      if (!res.ok || !data.downloadUrl) {
        setError(data.error || "Gagal memproses unduhan proposal.");
        setIsBusy(false);
        return;
      }

      const nextResult: ProposalResult = {
        downloadUrl: data.downloadUrl,
        filename: data.filename || "Proposal-BUF11.pdf",
        proposalType: data.proposalType || proposalType,
      };
      setResult(nextResult);

      // Memulai unduhan PDF otomatis
      const link = document.createElement("a");
      link.href = nextResult.downloadUrl;
      link.download = nextResult.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setError("Terjadi kesalahan jaringan. Coba lagi sebentar.");
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="bg-white rounded-lg border border-line p-6 sm:p-10 shadow-soft">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5">
          <span className="eyebrow mb-3">Dokumen Resmi</span>
          <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink">
            Unduh Proposal BUF #11
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-muted leading-relaxed">
            Isi kontak singkat perwakilan instansi atau perusahaan agar koordinator kami dapat mengirim pembaruan teknis dan memfasilitasi kerja sama secara cepat.
          </p>

          <div className="mt-6 space-y-3">
            {PROPOSAL_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setProposalType(item.id);
                  setResult(null);
                }}
                aria-pressed={proposalType === item.id}
                className={cn(
                  "w-full text-left rounded-md border-2 p-4 transition-colors focus-ring",
                  proposalType === item.id
                    ? "border-line bg-ink text-white"
                    : "border-line/30 bg-cream/50 text-ink hover:border-ink/40"
                )}
              >
                <div className="flex items-center gap-2 font-display font-semibold text-sm">
                  <FileText className="h-4 w-4 shrink-0" aria-hidden />
                  <span>{item.label}</span>
                </div>
                <p
                  className={cn(
                    "mt-1 text-xs leading-relaxed",
                    proposalType === item.id ? "text-white/80" : "text-ink-muted"
                  )}
                >
                  {item.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          {result ? (
            <div className="rounded-lg border border-line/30 bg-cream/50 p-6 sm:p-8 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-ink border border-line/20">
                <CheckCircle2 className="h-7 w-7" aria-hidden />
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                Proposal Siap Diunduh
              </h3>
              <p className="mt-2 text-sm text-ink-muted">
                Terima kasih, kontak Anda sudah tercatat di sistem panitia. Jika unduhan tidak berjalan otomatis, klik tombol di bawah ini (tautan aktif selama 15 menit).
              </p>

              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={result.downloadUrl}
                  download={result.filename}
                  className="min-h-[46px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center justify-center gap-2"
                >
                  <Download className="h-4 w-4" aria-hidden />
                  <span>Unduh {result.filename}</span>
                </a>
                <a
                  href={site.contacts.sponsorship.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-2.5 rounded-md border border-line bg-white hover:bg-cream text-ink font-semibold text-sm inline-flex items-center justify-center gap-1.5"
                >
                  <span>Diskusi dengan {site.contacts.sponsorship.name}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  setFormOpenedAt(Date.now());
                }}
                className="mt-5 text-xs font-semibold text-ink-muted hover:text-ink underline-offset-2 hover:underline"
              >
                Unduh jenis proposal lainnya
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="prop-company-website">Jangan diisi</label>
                <input
                  id="prop-company-website"
                  name="companyWebsite"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  {error}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prop-name" className="block text-sm font-semibold text-ink mb-1.5">
                    Nama PIC / Pemohon <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="prop-name"
                    type="text"
                    maxLength={100}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                  />
                </div>
                <div>
                  <label htmlFor="prop-wa" className="block text-sm font-semibold text-ink mb-1.5">
                    No. WhatsApp Aktif <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="prop-wa"
                    type="tel"
                    maxLength={20}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="prop-org" className="block text-sm font-semibold text-ink mb-1.5">
                  Perusahaan / Perguruan Tinggi / Instansi <span className="text-red-600">*</span>
                </label>
                <input
                  id="prop-org"
                  type="text"
                  maxLength={140}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Contoh: PT Maju Bersama / Universitas ..."
                  className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                />
              </div>

              <div>
                <label htmlFor="prop-notes" className="block text-sm font-semibold text-ink mb-1.5">
                  Catatan / minat paket <span className="text-xs font-normal text-ink-muted">(opsional)</span>
                </label>
                <input
                  id="prop-notes"
                  type="text"
                  maxLength={280}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Tertarik paket Gold / Barter produk"
                  className="h-11 w-full rounded-md border border-line/25 bg-cream/40 px-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
                />
              </div>

              <button
                type="submit"
                disabled={isBusy}
                aria-busy={isBusy}
                className="btn-primary w-full disabled:opacity-60 disabled:pointer-events-none"
              >
                <Download className="h-4 w-4" aria-hidden />
                <span>{isBusy ? "Menyiapkan PDF…" : "Catat Kontak & Unduh Proposal PDF"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
