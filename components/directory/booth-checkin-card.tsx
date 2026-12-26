"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Stamp,
  Ticket,
  AlertCircle,
  Loader2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BOOTH_TARGET, PASS_CODE_REGEX } from "@/lib/validation";
import {
  clearActivePass,
  readActivePass,
  saveActivePass,
  type ActivePass,
} from "@/lib/pass-storage";

type BoothScanResult = {
  recorded: boolean;
  alreadyVisited: boolean;
  campusName: string;
  target: number;
  visitedCount: number;
  completed: boolean;
  visits: Array<{ slug: string; name: string; createdAt: string }>;
};

export function BoothCheckinCard({
  slug,
  campusName,
}: {
  slug: string;
  campusName: string;
}) {
  const searchParams = useSearchParams();
  const boothToken = searchParams.get("booth")?.trim() || "";

  const [activePass, setActivePass] = useState<ActivePass | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<BoothScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkedStorage, setCheckedStorage] = useState(false);

  const submitVisit = useCallback(
    async (codeToUse: string, fromManualInput = false) => {
      if (!boothToken) return;
      const normalized = codeToUse.trim().toUpperCase();
      if (!PASS_CODE_REGEX.test(normalized)) {
        setErrorMsg("Format Kode Hadir harus seperti BUF11-7F3K2A.");
        return;
      }

      setSubmitting(true);
      setErrorMsg(null);

      try {
        const res = await fetch("/api/booth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            passCode: normalized,
            slug,
            token: boothToken,
          }),
        });

        const payload = (await res.json()) as Partial<BoothScanResult> & { error?: string };

        if (!res.ok) {
          if (res.status === 404 && !fromManualInput) {
            clearActivePass();
            setActivePass(null);
          }
          if (res.status === 409 && payload.alreadyVisited) {
            const currentSaved = activePass ?? readActivePass();
            const nextPass: ActivePass =
              currentSaved?.passCode === normalized
                ? currentSaved
                : {
                    passCode: normalized,
                    fullName: "Peserta Terdaftar",
                    origin: "BUF #11",
                    role: "",
                    visitDay: "belum",
                    checkedIn: false,
                    createdAt: "",
                  };
            saveActivePass(nextPass);
            setActivePass(nextPass);
            setResult({
              recorded: false,
              alreadyVisited: true,
              campusName: payload.campusName || campusName,
              target: typeof payload.target === "number" ? payload.target : BOOTH_TARGET,
              visitedCount: typeof payload.visitedCount === "number" ? payload.visitedCount : 1,
              completed: Boolean(payload.completed),
              visits: Array.isArray(payload.visits) ? payload.visits : [],
            });
            setErrorMsg(
              payload.error ||
                `Scan gagal: Anda sudah mengunjungi booth ${payload.campusName || campusName} sebelumnya.`
            );
            return;
          }
          setErrorMsg(payload.error || "Gagal mencatat kunjungan booth.");
          return;
        }

        const currentSaved = activePass ?? readActivePass();
        const nextPass: ActivePass =
          currentSaved?.passCode === normalized
            ? currentSaved
            : {
                passCode: normalized,
                fullName: "Peserta Terdaftar",
                origin: "BUF #11",
                role: "",
                visitDay: "belum",
                checkedIn: false,
                createdAt: "",
              };
        saveActivePass(nextPass);
        setActivePass(nextPass);

        setResult({
          recorded: Boolean(payload.recorded),
          alreadyVisited: Boolean(payload.alreadyVisited),
          campusName: payload.campusName || campusName,
          target: typeof payload.target === "number" ? payload.target : BOOTH_TARGET,
          visitedCount: typeof payload.visitedCount === "number" ? payload.visitedCount : 1,
          completed: Boolean(payload.completed),
          visits: Array.isArray(payload.visits) ? payload.visits : [],
        });
      } catch {
        setErrorMsg("Koneksi gagal. Periksa jaringan internet lalu coba scan ulang.");
      } finally {
        setSubmitting(false);
      }
    },
    [activePass, boothToken, campusName, slug]
  );

  useEffect(() => {
    if (!boothToken) return;
    const saved = readActivePass();
    setActivePass(saved);
    setCheckedStorage(true);
    if (saved) {
      submitVisit(saved.passCode, false);
    }
    // Jalankan otomatis saat parameter ?booth= terdeteksi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boothToken, slug]);

  if (!boothToken) return null;

  const target = result?.target ?? BOOTH_TARGET;
  const count = result?.visitedCount ?? 0;
  const pct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));

  return (
    <div
      className="mb-6 rounded-xl border-2 border-ink/20 bg-white p-5 sm:p-6 shadow-soft"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">
          <Stamp className="h-3.5 w-3.5" aria-hidden />
          Check-in Booth Kampus · {campusName}
        </span>
        {activePass ? (
          <span className="font-mono text-xs font-bold text-ink-muted">
            {activePass.passCode}
          </span>
        ) : null}
      </div>

      {submitting && !result ? (
        <div className="mt-4 flex items-center gap-2.5 text-sm font-medium text-ink">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          <span>Mencatat stempel kunjungan booth {campusName}…</span>
        </div>
      ) : null}

      {errorMsg && !result?.alreadyVisited ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">{errorMsg}</p>
            <div className="mt-2 flex flex-wrap gap-3 text-xs font-semibold">
              <Link href="/presensi" className="underline hover:text-red-950">
                Buka Halaman Presensi / E-Pass →
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {result ? (
        <div className="mt-4 space-y-4">
          <div
            className={cn(
              "flex items-start gap-3 rounded-lg p-3.5 border",
              result.alreadyVisited
                ? "border-red-200 bg-red-50"
                : "border-emerald-200 bg-emerald-50/50"
            )}
          >
            <div
              className={cn(
                "grid h-10 w-10 shrink-0 place-items-center rounded-full border",
                result.alreadyVisited
                  ? "bg-red-100 border-red-200 text-red-700"
                  : result.completed
                    ? "bg-emerald-100 border-emerald-200 text-emerald-700"
                    : "bg-white border-emerald-200 text-emerald-700"
              )}
            >
              {result.alreadyVisited ? (
                <AlertCircle className="h-5 w-5" aria-hidden />
              ) : result.completed ? (
                <Sparkles className="h-5 w-5" aria-hidden />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
              )}
            </div>
            <div>
              <h2
                className={cn(
                  "font-display text-lg font-bold",
                  result.alreadyVisited ? "text-red-900" : "text-ink"
                )}
              >
                {result.alreadyVisited
                  ? `Scan Gagal — Booth ${result.campusName} Sudah Dikunjungi`
                  : `Stempel Booth ${result.campusName} Tercatat!`}
              </h2>
              <p
                className={cn(
                  "text-xs sm:text-sm mt-0.5",
                  result.alreadyVisited ? "text-red-800" : "text-ink-muted"
                )}
              >
                {result.alreadyVisited
                  ? `Anda sudah pernah memindai QR booth ${result.campusName} sebelumnya, sehingga tidak dapat di-scan ulang. Kunjungi booth kampus lain untuk menambah stempel (${count}/${target}).`
                  : result.completed
                    ? `Target ${target} booth sudah terpenuhi (${count}/${target}). Kamu siap menunjukkan E-Pass ke panitia!`
                    : `Progres kamu saat ini ${count} dari ${target} booth. Kunjungi dan scan Live QR di ${target - count} booth lagi untuk melengkapi target!`}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink mb-1.5">
              <span>Progres Stempel Booth</span>
              <span>
                {count} / {target} Booth
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream border border-line/20">
              <div
                className={cn(
                  "h-full transition-all duration-300",
                  result.completed ? "bg-emerald-600" : "bg-ink"
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {result.visits.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {result.visits.map((v) => (
                <Link
                  key={v.slug}
                  href={`/directory/${v.slug}`}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-semibold",
                    v.slug === slug
                      ? "border-ink bg-ink text-white"
                      : "border-line/25 bg-cream/60 text-ink hover:border-ink/40"
                  )}
                >
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden />
                  <span>{v.name}</span>
                </Link>
              ))}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/presensi"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-md bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink-soft"
            >
              <Ticket className="h-3.5 w-3.5" aria-hidden />
              <span>Lihat E-Pass Saya</span>
            </Link>
            <Link
              href="/directory"
              className="min-h-[40px] inline-flex items-center gap-1 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <span>Jelajahi Booth Lain</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}

      {checkedStorage && !activePass && !submitting && !result ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-ink-muted">
            Perangkat atau browser ini belum menyimpan E-Pass aktif. Masukkan{" "}
            <strong className="text-ink">Kode Hadir</strong> kamu sekali saja (misal{" "}
            <code className="font-mono text-xs bg-cream px-1.5 py-0.5 rounded">BUF11-7F3K2A</code>
            ) atau isi presensi utama jika belum pernah daftar.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitVisit(manualCode, true);
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              placeholder="Masukkan Kode Hadir (BUF11-XXXXXX)"
              aria-label="Kode Hadir Peserta"
              className="h-11 flex-1 rounded-md border border-line/35 bg-cream/40 px-3.5 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
            />
            <button
              type="submit"
              disabled={!manualCode.trim() || submitting}
              className="min-h-[44px] rounded-md bg-ink px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-ink-soft disabled:opacity-50"
            >
              Catat Kunjungan Booth
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span>Belum isi presensi sama sekali?</span>
            <Link href="/presensi" className="font-semibold text-ink underline">
              Isi Presensi Dulu (30 detik) →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
