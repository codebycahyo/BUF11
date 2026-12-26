"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  LogOut,
  ScanLine,
  ShieldCheck,
  Stamp,
  Ticket,
} from "lucide-react";
import { site } from "@/lib/site";
import {
  buildPanitiaMessage,
  panitiaDisplayPhone,
  panitiaWaUrl,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import {
  ATTENDANCE_ROLES,
  BOOTH_TARGET,
  PASS_CODE_REGEX,
  visitDayLabel,
} from "@/lib/validation";
import {
  clearActivePass,
  readActivePass,
  saveActivePass,
  type ActivePass,
} from "@/lib/pass-storage";
import { LocalQrCode } from "@/components/common/local-qr";
import { BoothQrScanner } from "@/components/booth/booth-qr-scanner";

type FieldErrors = {
  fullName?: string;
  origin?: string;
  phone?: string;
};

type SubmittedPass = ActivePass;

type BoothProgress = {
  target: number;
  visitedCount: number;
  completed: boolean;
  visits: Array<{ slug: string; name: string; createdAt: string }>;
};

type CopyKind = "pass" | "message" | "phone" | null;

type BannerState = {
  tone: "ok" | "warn" | "error";
  msg: string;
};

export function RegisterForm() {
  const searchParams = useSearchParams();
  const rawSesi = (searchParams.get("sesi") || "").trim().toLowerCase();
  const projectorSessionDay =
    rawSesi === "hari-1" || rawSesi === "hari-2" ? rawSesi : null;
  const projectorToken = (searchParams.get("pt") || "").trim().toLowerCase();
  const projectorClass = (searchParams.get("kelas") || "").trim().slice(0, 80);
  const hasProjectorParams = Boolean(projectorSessionDay && projectorToken);

  const [role, setRole] = useState<(typeof ATTENDANCE_ROLES)[number]>(ATTENDANCE_ROLES[0]);
  const [fullName, setFullName] = useState("");
  const [origin, setOrigin] = useState(projectorClass);
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [formOpenedAt, setFormOpenedAt] = useState<number>(() => Date.now());

  const [submittedPass, setSubmittedPass] = useState<SubmittedPass | null>(null);
  const [boothProgress, setBoothProgress] = useState<BoothProgress | null>(null);
  const [projectorBanner, setProjectorBanner] = useState<BannerState | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Panel pemulihan E-Pass (jika siswa ke-logout / ganti browser / Incognito)
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverMode, setRecoverMode] = useState<"code" | "name">("code");
  const [recoverCode, setRecoverCode] = useState("");
  const [recoverName, setRecoverName] = useState("");
  const [recoverOrigin, setRecoverOrigin] = useState(projectorClass);
  const [recoverBusy, setRecoverBusy] = useState(false);
  const [recoverError, setRecoverError] = useState<string | null>(null);

  const [isBusy, setIsBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [copied, setCopied] = useState<CopyKind>(null);
  const [liveTotal, setLiveTotal] = useState<number | null>(null);

  useEffect(() => {
    if (projectorClass) {
      setOrigin((prev) => (prev.trim() ? prev : projectorClass));
      setRecoverOrigin((prev) => (prev.trim() ? prev : projectorClass));
    }
  }, [projectorClass]);

  useEffect(() => {
    setFormOpenedAt(Date.now());
    const saved = readActivePass();
    if (saved) {
      setSubmittedPass(saved);
    }
    fetch("/api/presensi")
      .then((r) => r.json())
      .then((data: { configured?: boolean; totalRegistered?: number }) => {
        if (data.configured && typeof data.totalRegistered === "number") {
          setLiveTotal(data.totalRegistered);
        }
      })
      .catch(() => {});
  }, []);

  // Jika pengguna yang sudah punya E-Pass membuka link QR Proyektor (?sesi=...&pt=...),
  // otomatis verifikasi kehadiran sesi tersebut.
  const activePassCode = submittedPass?.passCode ?? null;
  useEffect(() => {
    if (!hasProjectorParams || !projectorSessionDay || !projectorToken || !activePassCode) {
      return;
    }

    let cancelled = false;
    fetch("/api/proyektor/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        passCode: activePassCode,
        sessionDay: projectorSessionDay,
        classLabel: projectorClass,
        token: projectorToken,
      }),
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          recorded?: boolean;
          alreadyCheckedIn?: boolean;
          fullName?: string;
          origin?: string;
          role?: string;
          visitDay?: string;
          checkedIn?: boolean;
          checkedInDays?: string[];
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) {
          if (res.status === 404) {
            clearActivePass();
            setSubmittedPass(null);
            return;
          }
          if (res.status === 409 && data.alreadyCheckedIn) {
            setSubmittedPass((prev) => {
              if (!prev) return prev;
              const updated: SubmittedPass = {
                ...prev,
                fullName: data.fullName || prev.fullName,
                origin: data.origin || prev.origin,
                role: data.role || prev.role,
                visitDay: data.visitDay || prev.visitDay,
                checkedIn: true,
                checkedInDays: Array.isArray(data.checkedInDays)
                  ? data.checkedInDays
                  : prev.checkedInDays,
              };
              saveActivePass(updated);
              return updated;
            });
          }
          setProjectorBanner({
            tone: "error",
            msg: data.error || "QR Proyektor gagal diverifikasi.",
          });
          return;
        }
        setSubmittedPass((prev) => {
          if (!prev) return prev;
          const updated: SubmittedPass = {
            ...prev,
            fullName: data.fullName || prev.fullName,
            origin: data.origin || prev.origin,
            role: data.role || prev.role,
            visitDay: data.visitDay || projectorSessionDay,
            checkedIn: true,
            checkedInDays: Array.isArray(data.checkedInDays)
              ? data.checkedInDays
              : prev.checkedInDays,
          };
          saveActivePass(updated);
          return updated;
        });
        setProjectorBanner({
          tone: "ok",
          msg: `Kehadiran ${visitDayLabel(projectorSessionDay)} berhasil diverifikasi dari QR Proyektor${
            projectorClass ? ` (${projectorClass})` : ""
          }!`,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [hasProjectorParams, projectorSessionDay, projectorClass, projectorToken, activePassCode]);

  // Sinkronkan progres stempel booth & status hadir terbaru dari database
  useEffect(() => {
    const code = submittedPass?.passCode;
    if (!code) {
      setBoothProgress(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/booth?passCode=${encodeURIComponent(code)}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) return null;
        return (await r.json()) as BoothProgress & {
          exists?: boolean;
          attendee?: ActivePass | null;
        };
      })
      .then((data) => {
        if (cancelled || !data) return;
        if (data.exists === false) {
          clearActivePass();
          setSubmittedPass(null);
          setBoothProgress(null);
          return;
        }
        if (data.attendee) {
          const synced: SubmittedPass = {
            passCode: data.attendee.passCode,
            fullName: data.attendee.fullName,
            origin: data.attendee.origin,
            role: data.attendee.role,
            visitDay: data.attendee.visitDay,
            checkedIn: data.attendee.checkedIn,
            checkedInDays: data.attendee.checkedInDays,
            createdAt: data.attendee.createdAt,
          };
          saveActivePass(synced);
          setSubmittedPass((prev) => {
            if (
              prev &&
              prev.passCode === synced.passCode &&
              prev.visitDay === synced.visitDay &&
              prev.checkedIn === synced.checkedIn &&
              prev.fullName === synced.fullName
            ) {
              return prev;
            }
            return synced;
          });
        }
        setBoothProgress({
          target: typeof data.target === "number" ? data.target : BOOTH_TARGET,
          visitedCount: typeof data.visitedCount === "number" ? data.visitedCount : 0,
          completed: Boolean(data.completed),
          visits: Array.isArray(data.visits) ? data.visits : [],
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [submittedPass?.passCode]);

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

  async function handleRecoverSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (recoverBusy) return;
    setRecoverError(null);

    if (recoverMode === "code") {
      const normalized = recoverCode.trim().toUpperCase();
      if (!PASS_CODE_REGEX.test(normalized)) {
        setRecoverError("Format Kode E-Pass harus seperti BUF11-7F3K2A.");
        return;
      }
    } else {
      if (recoverName.trim().length < 2 || recoverOrigin.trim().length < 2) {
        setRecoverError("Masukkan Nama Lengkap dan Kelas/Asal sama seperti saat mendaftar.");
        return;
      }
    }

    setRecoverBusy(true);
    try {
      const res = await fetch("/api/presensi/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          recoverMode === "code"
            ? { mode: "code", passCode: recoverCode.trim().toUpperCase() }
            : {
                mode: "name",
                fullName: recoverName.trim(),
                origin: recoverOrigin.trim(),
              }
        ),
      });
      const payload = (await res.json()) as Partial<SubmittedPass> & { error?: string };
      if (!res.ok || !payload.passCode) {
        setRecoverError(payload.error || "E-Pass tidak ditemukan.");
        return;
      }

      const restoredPass: SubmittedPass = {
        passCode: payload.passCode,
        fullName: payload.fullName || "Peserta BUF #11",
        origin: payload.origin || "",
        role: payload.role || "",
        visitDay: payload.visitDay || "belum",
        checkedIn: Boolean(payload.checkedIn),
        checkedInDays: Array.isArray(payload.checkedInDays) ? payload.checkedInDays : [],
        createdAt: payload.createdAt || "",
      };
      saveActivePass(restoredPass);
      setSubmittedPass(restoredPass);
      setRecoverOpen(false);
      setProjectorBanner({
        tone: "ok",
        msg: `E-Pass atas nama ${restoredPass.fullName} berhasil dipulihkan!`,
      });
    } catch {
      setRecoverError("Koneksi gagal. Periksa jaringan internet lalu coba lagi.");
    } finally {
      setRecoverBusy(false);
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
          projectorSessionDay: hasProjectorParams ? projectorSessionDay ?? undefined : undefined,
          phone: trimmedPhone,
          interest: interest.trim(),
          projectorToken: hasProjectorParams ? projectorToken : "",
          projectorClass: hasProjectorParams ? projectorClass : "",
          companyWebsite,
          formOpenedAt,
        }),
      });

      const payload = (await res.json()) as Partial<SubmittedPass> & {
        restored?: boolean;
        verifiedProjectorDay?: string | null;
        alreadyCheckedIn?: boolean;
        projectorExpired?: boolean;
        deviceBlocked?: boolean;
        deviceBlockedMessage?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setServerError(payload.error || "Gagal menyimpan E-Pass. Silakan coba lagi.");
        setIsBusy(false);
        return;
      }

      const nextPass: SubmittedPass = {
        passCode: payload.passCode || "BUF11-OK",
        fullName: payload.fullName || trimmedName,
        origin: payload.origin || trimmedOrigin,
        role: payload.role || role,
        visitDay: payload.visitDay || "belum",
        checkedIn: Boolean(payload.checkedIn),
        checkedInDays: Array.isArray(payload.checkedInDays) ? payload.checkedInDays : [],
        createdAt: payload.createdAt || new Date().toISOString(),
      };
      saveActivePass(nextPass);

      if (payload.deviceBlocked && payload.deviceBlockedMessage) {
        setProjectorBanner({
          tone: "error",
          msg: `${payload.restored ? "E-Pass dipulihkan" : "E-Pass tersimpan"}, namun check-in proyektor ditolak: ${payload.deviceBlockedMessage}`,
        });
      } else if (payload.verifiedProjectorDay && payload.alreadyCheckedIn) {
        setProjectorBanner({
          tone: "error",
          msg: `Presensi gagal: Anda sudah presensi pada ${visitDayLabel(
            payload.verifiedProjectorDay
          )} sebelumnya. QR sesi ini tidak dapat di-scan ulang.`,
        });
      } else if (payload.verifiedProjectorDay) {
        setProjectorBanner({
          tone: "ok",
          msg: `${payload.restored ? "E-Pass dipulihkan & kehadiran" : "E-Pass & kehadiran"} ${visitDayLabel(
            payload.verifiedProjectorDay
          )} terverifikasi otomatis dari QR Proyektor${projectorClass ? ` (${projectorClass})` : ""}!`,
        });
      } else if (payload.projectorExpired) {
        setProjectorBanner({
          tone: "warn",
          msg: `${
            payload.restored ? "E-Pass kamu berhasil dipulihkan" : "E-Pass kamu sudah tersimpan"
          }! Karena QR Proyektor sempat berganti saat mengisi formulir, klik tombol "Scan QR Proyektor" di bawah 1x lagi untuk mencatat kehadiran.`,
        });
      } else if (payload.restored) {
        setProjectorBanner({
          tone: "ok",
          msg: "Data lama ditemukan — E-Pass & riwayat kehadiran kamu otomatis dipulihkan tanpa duplikasi.",
        });
      }

      setSubmittedPass(nextPass);
      if (!payload.restored) {
        setLiveTotal((prev) => (typeof prev === "number" ? prev + 1 : null));
      }
    } catch {
      setServerError("Koneksi gagal. Periksa jaringan internet lalu coba lagi.");
    } finally {
      setIsBusy(false);
    }
  }

  function resetForAnother() {
    clearActivePass();
    setScannerOpen(false);
    setConfirmLogout(false);
    setProjectorBanner(null);
    setSubmittedPass(null);
    setBoothProgress(null);
    setFullName("");
    setOrigin(projectorClass);
    setPhone("");
    setInterest("");
    setServerError(null);
    setCopied(null);
    setFormOpenedAt(Date.now());
  }

  if (submittedPass) {
    const checkInUrl = `${site.url}/panitia/presensi?code=${encodeURIComponent(
      submittedPass.passCode
    )}`;
    const isCheckedIn =
      Boolean(submittedPass.checkedIn) ||
      submittedPass.visitDay === "hari-1" ||
      submittedPass.visitDay === "hari-2" ||
      submittedPass.visitDay === "keduanya";

    return (
      <div className="rounded-lg border border-line bg-white p-7 sm:p-10 shadow-soft">
        <div className="flex flex-col items-center text-center">
          <div
            className={cn(
              "grid h-14 w-14 place-items-center rounded-full border",
              isCheckedIn
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-cream text-ink border-line/20"
            )}
          >
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
            <Ticket className="h-3.5 w-3.5" aria-hidden />
            E-Pass Digital BUF #11
          </span>
          <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
            {isCheckedIn ? "Kehadiran Terverifikasi" : "E-Pass Siap Digunakan"}
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-ink-muted">
            {isCheckedIn
              ? "Simpan atau tangkap layar E-Pass ini. Untuk Hari ke-2 atau kunjungan stand kampus, cukup scan QR lewat tombol kamera di bawah."
              : "E-Pass kamu sudah aktif! Saat di kelas/lokasi, pindai Live QR di Proyektor untuk mengonfirmasi kehadiran Hari 1 & Hari 2."}
          </p>
        </div>

        {projectorBanner ? (
          <div
            role="status"
            className={cn(
              "mt-5 rounded-lg border px-4 py-3 text-xs sm:text-sm font-semibold text-center",
              projectorBanner.tone === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : projectorBanner.tone === "warn"
                  ? "border-amber-200 bg-amber-50 text-amber-900"
                  : "border-red-200 bg-red-50 text-red-800"
            )}
          >
            {projectorBanner.msg}
          </div>
        ) : null}

        {/* Aksi utama check-in proyektor ketika belum check-in */}
        {!isCheckedIn ? (
          <div className="mt-5 rounded-lg border-2 border-amber-200 bg-amber-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-left">
              <p className="text-xs sm:text-sm font-bold text-amber-950 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                <span>Status: Belum Check-in Proyektor</span>
              </p>
              <p className="mt-1 text-xs text-amber-900/90 leading-relaxed">
                Arahkan kamera ke Live QR Proyektor di kelas agar status berubah menjadi <strong>Hadir</strong> (1 HP = 1 check-in per hari).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="shrink-0 min-h-[44px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 focus-ring"
            >
              <ScanLine className="h-4 w-4" aria-hidden />
              <span>Scan QR Proyektor</span>
            </button>
          </div>
        ) : null}

        <div className="mt-6 rounded-lg border border-line/30 bg-cream/50 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="shrink-0 flex flex-col items-center">
            <LocalQrCode
              value={checkInUrl}
              alt={`Kode QR E-Pass ${submittedPass.passCode}`}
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
            <span className="mt-1 text-[11px] text-ink-muted">
              Simpan / screenshot kode ini
            </span>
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
              <dt className="text-xs font-medium text-ink-muted">Status Kehadiran</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border",
                    isCheckedIn
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-amber-50 text-amber-900 border-amber-200"
                  )}
                >
                  {isCheckedIn ? `✓ ${visitDayLabel(submittedPass.visitDay)}` : "Terdaftar · Belum Check-in"}
                </span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Progres Stempel Booth & Scanner Proyektor */}
        {(() => {
          const target = boothProgress?.target ?? BOOTH_TARGET;
          const count = boothProgress?.visitedCount ?? 0;
          const pct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));
          const completed = boothProgress?.completed ?? false;
          return (
            <div className="mt-5 rounded-lg border border-line/30 bg-cream/35 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Stamp className="h-4 w-4 text-ink" aria-hidden />
                  <span>Stempel Kunjungan Booth Kampus</span>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
                    completed
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-white text-ink border border-line/30"
                  )}
                >
                  {count} / {target} Booth{completed ? " · Target Tercapai!" : ""}
                </span>
              </div>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white border border-line/20">
                <div
                  className={cn(
                    "h-full transition-all duration-300",
                    completed ? "bg-emerald-600" : "bg-ink"
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <p className="mt-2.5 text-xs text-ink-muted">
                {completed
                  ? "Selamat! Kamu sudah mengumpulkan minimal 5 stempel booth kampus. Tunjukkan E-Pass ini ke meja panitia untuk verifikasi doorprize/stempel."
                  : `Gunakan tombol kamera di bawah untuk memindai QR Proyektor (Hari 1 & 2) maupun QR Booth ${
                      target - count
                    } kampus lagi — langsung tercatat otomatis.`}
              </p>

              {boothProgress && boothProgress.visits.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {boothProgress.visits.map((v) => (
                    <Link
                      key={v.slug}
                      href={`/directory/${v.slug}`}
                      className="inline-flex items-center gap-1 rounded-md border border-line/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-ink/40"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden />
                      <span>{v.name}</span>
                    </Link>
                  ))}
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 focus-ring"
                >
                  <ScanLine className="h-4 w-4" aria-hidden />
                  <span>Scan QR Proyektor / Booth</span>
                </button>
                <Link
                  href="/directory"
                  className="min-h-[44px] px-3.5 py-2 rounded-md border border-line/40 bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center"
                >
                  Lihat 30 Kampus →
                </Link>
              </div>
            </div>
          );
        })()}

        {scannerOpen ? (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 backdrop-blur-sm p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Scanner QR Proyektor dan Booth"
            onClick={() => setScannerOpen(false)}
          >
            <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
              <BoothQrScanner
                passCode={submittedPass.passCode}
                onVisitRecorded={(res) => {
                  setBoothProgress({
                    target: res.target,
                    visitedCount: res.visitedCount,
                    completed: res.completed,
                    visits: res.visits,
                  });
                }}
                onProjectorCheckedIn={(res) => {
                  setSubmittedPass((prev) => {
                    if (!prev) return prev;
                    const updated: SubmittedPass = {
                      ...prev,
                      fullName: res.fullName || prev.fullName,
                      origin: res.origin || prev.origin,
                      role: res.role || prev.role,
                      visitDay: res.visitDay || res.sessionDay,
                      checkedIn: true,
                      checkedInDays: res.checkedInDays ?? prev.checkedInDays,
                    };
                    saveActivePass(updated);
                    return updated;
                  });
                  setProjectorBanner({
                    tone: res.alreadyCheckedIn ? "error" : "ok",
                    msg: res.alreadyCheckedIn
                      ? `Presensi gagal: Anda sudah presensi pada ${visitDayLabel(res.sessionDay)} sebelumnya.`
                      : `Kehadiran ${visitDayLabel(res.sessionDay)} berhasil diverifikasi dari QR Proyektor${
                          res.classLabel ? ` (${res.classLabel})` : ""
                        }!`,
                  });
                }}
                onClose={() => setScannerOpen(false)}
              />
            </div>
          </div>
        ) : null}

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

        {/* Konfirmasi 2-langkah agar siswa tidak tidak sengaja ke-logout */}
        <div className="mt-6 pt-5 border-t border-line/15 text-center">
          {!confirmLogout ? (
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="text-xs sm:text-sm font-semibold text-ink-muted underline-offset-2 hover:text-ink hover:underline focus-ring rounded px-1 inline-flex items-center gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              <span>Keluar / ganti E-Pass di perangkat ini</span>
            </button>
          ) : (
            <div className="mx-auto max-w-md rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-left space-y-3">
              <p className="text-xs text-amber-950 leading-relaxed">
                Yakin ingin keluar dari E-Pass{" "}
                <strong className="font-mono">{submittedPass.passCode}</strong>? Data kamu tetap aman di server dan bisa dipulihkan lagi kapan saja pakai kode E-Pass atau Nama + Kelas.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={resetForAnother}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink-soft"
                >
                  Ya, Keluar dari E-Pass
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-line/40 bg-white text-ink text-xs font-semibold hover:bg-cream"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line bg-white p-7 shadow-soft sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reg-form-heading" className="font-display text-xl font-semibold text-ink">
          {hasProjectorParams ? "Daftar E-Pass & Verifikasi Hadir" : "Buat E-Pass Peserta BUF #11"}
        </h2>
        {typeof liveTotal === "number" && liveTotal > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line/25 bg-cream px-3 py-1 text-xs font-semibold text-ink">
            {liveTotal.toLocaleString("id-ID")} peserta tercatat
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm text-ink-muted leading-relaxed">
        Isi formulir ini <strong>1x saja</strong> untuk mendapatkan E-Pass Digital. Status kehadiran{" "}
        <strong>Hari 1 &amp; Hari 2</strong> otomatis tercatat saat kamu memindai Live QR Proyektor di kelas/lokasi (1 HP = 1 check-in per hari).
      </p>

      {/* Panel cepat: Pulihkan E-Pass jika sudah daftar / ke-logout / ganti browser */}
      <div className="mt-5 mb-6 rounded-lg border border-line/25 bg-cream/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink">
            <KeyRound className="h-4 w-4 text-ink shrink-0" aria-hidden />
            <span>Sudah pernah daftar atau ke-logout?</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecoverOpen((v) => !v);
              setRecoverError(null);
            }}
            className="text-xs font-bold text-ink underline underline-offset-2 hover:text-ink-soft"
          >
            {recoverOpen ? "Tutup" : "Pulihkan E-Pass →"}
          </button>
        </div>

        {recoverOpen ? (
          <form onSubmit={handleRecoverSubmit} className="mt-4 pt-3.5 border-t border-line/15 space-y-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setRecoverMode("code");
                  setRecoverError(null);
                }}
                className={cn(
                  "flex-1 min-h-[38px] rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
                  recoverMode === "code"
                    ? "border-ink bg-ink text-white"
                    : "border-line/30 bg-white text-ink hover:bg-cream"
                )}
              >
                Pakai Kode E-Pass
              </button>
              <button
                type="button"
                onClick={() => {
                  setRecoverMode("name");
                  setRecoverError(null);
                }}
                className={cn(
                  "flex-1 min-h-[38px] rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors",
                  recoverMode === "name"
                    ? "border-ink bg-ink text-white"
                    : "border-line/30 bg-white text-ink hover:bg-cream"
                )}
              >
                Pakai Nama + Kelas
              </button>
            </div>

            {recoverError ? (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
              >
                {recoverError}
              </div>
            ) : null}

            {recoverMode === "code" ? (
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={recoverCode}
                  onChange={(e) => setRecoverCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: BUF11-7F3K2A"
                  className="h-10 flex-1 rounded-md border border-line/35 bg-white px-3 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={recoverBusy || !recoverCode.trim()}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs font-semibold disabled:opacity-50"
                >
                  {recoverBusy ? "Mencari…" : "Pulihkan"}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={recoverName}
                    onChange={(e) => setRecoverName(e.target.value)}
                    placeholder="Nama lengkap saat mendaftar"
                    className="h-10 w-full rounded-md border border-line/35 bg-white px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                  <input
                    type="text"
                    value={recoverOrigin}
                    onChange={(e) => setRecoverOrigin(e.target.value)}
                    placeholder="Kelas / asal sekolah saat mendaftar"
                    className="h-10 w-full rounded-md border border-line/35 bg-white px-3 text-sm text-ink focus:border-ink focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={recoverBusy || !recoverName.trim() || !recoverOrigin.trim()}
                  className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs font-semibold disabled:opacity-50"
                >
                  {recoverBusy ? "Mencari E-Pass…" : "Cari & Pulihkan E-Pass"}
                </button>
              </div>
            )}
          </form>
        ) : null}
      </div>

      {hasProjectorParams && projectorSessionDay ? (
        <div className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs sm:text-sm text-emerald-900 flex items-start gap-2.5">
          <Lock className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" aria-hidden />
          <div>
            <p className="font-semibold">
              Terhubung dari QR Proyektor · {visitDayLabel(projectorSessionDay)}
              {projectorClass ? ` (${projectorClass})` : ""}
            </p>
            <p className="text-xs text-emerald-800 mt-0.5">
              Setelah simpan, E-Pass kamu langsung terbit dan kehadiran sesi ini otomatis terverifikasi.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} aria-labelledby="reg-form-heading" noValidate>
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
              Kampus / jurusan minat{" "}
              <span className="text-xs font-normal text-ink-muted">(opsional)</span>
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
          <span>
            {isBusy
              ? "Menyimpan E-Pass…"
              : hasProjectorParams
                ? "Simpan E-Pass & Verifikasi Hadir"
                : "Buat E-Pass Digital Sekarang"}
          </span>
          {!isBusy ? <ArrowRight className="h-4 w-4" aria-hidden /> : null}
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>Data dilindungi validasi ketat &amp; hanya diakses oleh panitia BUF #11.</span>
        </p>
      </form>
    </div>
  );
}
