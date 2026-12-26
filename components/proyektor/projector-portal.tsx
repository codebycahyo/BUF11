"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Clock,
  Lock,
  LogOut,
  Maximize2,
  Minimize2,
  Monitor,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROJECTOR_DAYS, type ProjectorDayId, visitDayLabel } from "@/lib/validation";
import { LocalQrCode } from "@/components/common/local-qr";

type LiveProjectorQr = {
  sessionDay: ProjectorDayId;
  classLabel: string;
  qrUrl: string;
  secondsRemaining: number;
  rotateSeconds: number;
};

type RecentCheckin = {
  pass_code: string;
  full_name: string;
  origin: string;
  class_label: string | null;
  created_at: string;
};

function formatTimeWib(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ProjectorPortal() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authRole, setAuthRole] = useState<"panitia" | "pj_kelas" | null>(null);
  const [dbConfigured, setDbConfigured] = useState(true);

  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [sessionDay, setSessionDay] = useState<ProjectorDayId>("hari-1");
  const [classInput, setClassInput] = useState("");
  const [activeClass, setActiveClass] = useState("");

  const [liveQr, setLiveQr] = useState<LiveProjectorQr | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [fullscreen, setFullscreen] = useState(false);

  const [totalDayCheckins, setTotalDayCheckins] = useState(0);
  const [totalClassCheckins, setTotalClassCheckins] = useState(0);
  const [recent, setRecent] = useState<RecentCheckin[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);

  const fetchLiveQr = useCallback(async () => {
    try {
      const params = new URLSearchParams({ day: sessionDay });
      if (activeClass) params.set("kelas", activeClass);
      const res = await fetch(`/api/proyektor/live?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setAuthRole(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as LiveProjectorQr;
      setLiveQr(data);
      setSecondsLeft(data.secondsRemaining);
    } catch {
      /* abaikan glitch sesaat */
    }
  }, [sessionDay, activeClass]);

  const fetchStats = useCallback(async () => {
    if (!dbConfigured) return;
    setLoadingStats(true);
    try {
      const params = new URLSearchParams({ day: sessionDay });
      if (activeClass) params.set("kelas", activeClass);
      const res = await fetch(`/api/proyektor/stats?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        totalDayCheckins?: number;
        totalClassCheckins?: number;
        recent?: RecentCheckin[];
      };
      if (typeof data.totalDayCheckins === "number") {
        setTotalDayCheckins(data.totalDayCheckins);
      }
      if (typeof data.totalClassCheckins === "number") {
        setTotalClassCheckins(data.totalClassCheckins);
      }
      if (Array.isArray(data.recent)) {
        setRecent(data.recent);
      }
    } catch {
      /* abaikan */
    } finally {
      setLoadingStats(false);
    }
  }, [sessionDay, activeClass, dbConfigured]);

  useEffect(() => {
    fetch("/api/proyektor/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          role?: "panitia" | "pj_kelas" | null;
          dbConfigured?: boolean;
        }) => {
          setAuthenticated(Boolean(data.authenticated));
          setAuthRole(data.role ?? null);
          setDbConfigured(data.dbConfigured !== false);
        }
      )
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchLiveQr();
      fetchStats();
    }
  }, [authenticated, fetchLiveQr, fetchStats]);

  // Countdown 1 detik -> refresh stateless QR setiap pergantian menit
  useEffect(() => {
    if (!authenticated) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void fetchLiveQr();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [authenticated, fetchLiveQr]);

  // Auto-refresh daftar hadir tiap 20 detik saat layar proyektor aktif
  useEffect(() => {
    if (!authenticated || !dbConfigured) return;
    const poll = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        void fetchStats();
      }
    }, 20_000);
    return () => window.clearInterval(poll);
  }, [authenticated, dbConfigured, fetchStats]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch("/api/proyektor/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        role?: "panitia" | "pj_kelas";
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "PIN PJ Kelas salah.");
        return;
      }
      setAuthenticated(true);
      setAuthRole(data.role ?? "pj_kelas");
      setPin("");
    } catch {
      setAuthError("Gagal menghubungi server.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/proyektor/auth", { method: "DELETE" });
    setAuthenticated(false);
    setAuthRole(null);
    setLiveQr(null);
    setRecent([]);
  }

  if (checkingAuth) {
    return (
      <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted">
        Memeriksa sesi PJ Kelas…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-7 sm:p-9 shadow-soft">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-cream border border-line/20 text-ink">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Login Proyektor PJ Kelas
            </h2>
            <p className="text-xs text-ink-muted">
              Akses terpisah khusus penanggung jawab kelas (tanpa akses admin)
            </p>
          </div>
        </div>

        <p className="text-sm text-ink-muted mb-5">
          Masukkan <strong className="text-ink">PIN PJ Kelas</strong> dari panitia BUF #11 untuk menampilkan QR Presensi dinamis 1-menit di proyektor kelas.
        </p>

        {authError ? (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="pj-pin" className="block text-sm font-semibold text-ink mb-1.5">
              PIN PJ Kelas
            </label>
            <input
              id="pj-pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.toUpperCase())}
              required
              autoComplete="current-password"
              placeholder="Contoh: PJ-XXXXXX"
              className="h-12 w-full rounded-md border border-line/35 bg-white px-4 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="w-full min-h-[48px] rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm disabled:opacity-60"
          >
            {authBusy ? "Memverifikasi…" : "Buka Layar Proyektor"}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>PIN PJ Kelas berbeda dengan PIN Panitia Umum demi keamanan data.</span>
        </div>
      </div>
    );
  }

  const rotateTotal = liveQr?.rotateSeconds ?? 60;
  const pctLeft = Math.max(0, Math.min(100, Math.round((secondsLeft / rotateTotal) * 100)));
  const shownCount = activeClass ? totalClassCheckins : totalDayCheckins;

  return (
    <div className="space-y-6">
      {/* Mode Layar Penuh Proyektor Kelas */}
      {fullscreen && liveQr ? (
        <div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-cream p-6 sm:p-10 text-center overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Layar Proyektor Presensi BUF #11"
        >
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            className="fixed right-5 top-5 min-h-[44px] px-4 py-2 rounded-md border border-line bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5 shadow-soft"
          >
            <Minimize2 className="h-4 w-4" />
            <span>Tutup Layar Penuh</span>
          </button>

          <span className="text-xs font-bold uppercase tracking-widest text-ink-muted">
            Scan Presensi Kehadiran · BUF #11 Anti-Tipsen
          </span>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-ink">
            {visitDayLabel(sessionDay)}
            {activeClass ? ` · Kelas ${activeClass}` : ""}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-ink-muted">
            Buka kamera HP atau <strong className="text-ink">buf.bamsayota.id/scan</strong> → arahkan ke QR ini
          </p>

          <div className="my-6 rounded-2xl border-2 border-line bg-white p-5 sm:p-6 shadow-2xl">
            <LocalQrCode value={liveQr.qrUrl} alt="QR Proyektor Presensi BUF #11" size={300} />
          </div>

          <div className="w-full max-w-md space-y-3">
            <div className="flex items-center justify-between text-sm font-semibold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                QR berganti otomatis (anti titip absen)
              </span>
              <span className="font-mono text-base font-bold">{secondsLeft} detik</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white border border-line/20">
              <div
                className="h-full bg-ink transition-all duration-700"
                style={{ width: `${pctLeft}%` }}
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-muted">
              <span className="rounded-full bg-white border border-line/30 px-3 py-1 font-semibold text-ink">
                {shownCount} siswa sudah hadir
                {activeClass ? ` (${activeClass})` : ""}
              </span>
              {recent.slice(0, 3).map((r) => (
                <span
                  key={`${r.pass_code}-${r.created_at}`}
                  className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-medium text-emerald-800"
                >
                  ✓ {r.full_name}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Header Kontrol PJ Kelas */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="flex items-center gap-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-ink text-white">
            <Monitor className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Proyektor Presensi {authRole === "panitia" ? "· Mode Panitia" : "· Mode PJ Kelas"}
            </span>
            <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-tight">
              QR Presensi Anti-Tipsen (Berubah Tiap 1 Menit)
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void fetchLiveQr();
              void fetchStats();
            }}
            disabled={loadingStats}
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-white"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loadingStats && "animate-spin")} />
            <span>Segarkan</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line/30 bg-white text-xs font-semibold text-ink-muted inline-flex items-center gap-1.5 hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Pilihan Hari & Kelas */}
      <div className="rounded-lg border border-line bg-white p-5 shadow-soft grid gap-4 md:grid-cols-12 items-end">
        <div className="md:col-span-6">
          <span className="block text-xs font-semibold text-ink mb-2">
            Pilih Sesi Hari Presensi
          </span>
          <div className="grid grid-cols-2 gap-2">
            {PROJECTOR_DAYS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => setSessionDay(day)}
                className={cn(
                  "min-h-[42px] px-3 py-2 rounded-md border-2 text-xs font-semibold text-left transition-colors",
                  sessionDay === day
                    ? "border-line bg-ink text-white"
                    : "border-line/30 bg-cream/40 text-ink hover:border-ink/40"
                )}
              >
                {visitDayLabel(day)}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setActiveClass(classInput.trim());
          }}
          className="md:col-span-6 flex flex-col sm:flex-row gap-2 sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="pj-class-input" className="block text-xs font-semibold text-ink mb-2">
              Nama Kelas (opsional — otomatis terisi di form siswa)
            </label>
            <input
              id="pj-class-input"
              type="text"
              maxLength={40}
              value={classInput}
              onChange={(e) => setClassInput(e.target.value)}
              placeholder="Contoh: XII-A"
              className="h-[42px] w-full rounded-md border border-line/35 bg-cream/30 px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] px-4 py-2 rounded-md border border-line bg-cream hover:bg-white text-xs font-semibold text-ink"
          >
            Terapkan Kelas
          </button>
        </form>
      </div>

      {/* Grid Utama: Live QR + Daftar Hadir Sesi */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-xl border-2 border-line bg-white p-6 shadow-soft flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">
            <QrCode className="h-3.5 w-3.5" />
            {visitDayLabel(sessionDay)}
            {activeClass ? ` · ${activeClass}` : ""}
          </span>
          <p className="mt-2 text-xs text-ink-muted max-w-xs">
            Tampilkan mode layar penuh ke proyektor LCD. Siswa cukup membuat E-Pass 1x lalu scan QR ini untuk konfirmasi hadir Hari 1 &amp; Hari 2 (1 HP = 1 check-in per hari).
          </p>

          <div className="my-5 rounded-xl border border-line/30 bg-cream/35 p-4">
            {liveQr ? (
              <LocalQrCode value={liveQr.qrUrl} alt="Live QR Proyektor BUF #11" size={230} />
            ) : (
              <div className="h-[230px] w-[230px] grid place-items-center text-xs text-ink-muted">
                Memuat QR…
              </div>
            )}
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Ganti QR otomatis
              </span>
              <span className="font-mono">{secondsLeft} detik lagi</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-cream border border-line/20">
              <div
                className="h-full bg-ink transition-all duration-700"
                style={{ width: `${pctLeft}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFullscreen(true)}
            disabled={!liveQr}
            className="mt-5 w-full min-h-[44px] px-4 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Maximize2 className="h-4 w-4" />
            <span>Tampilkan Layar Penuh di Proyektor</span>
          </button>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
              <div className="text-xs font-medium text-ink-muted">
                Hadir Proyektor ({sessionDay === "hari-1" ? "Hari 1" : "Hari 2"})
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-ink">
                {totalDayCheckins.toLocaleString("id-ID")}
              </div>
            </div>
            <div className="rounded-lg border border-line bg-white p-4 shadow-soft">
              <div className="text-xs font-medium text-ink-muted">
                {activeClass ? `Kelas ${activeClass}` : "Filter Kelas"}
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-ink">
                {activeClass ? totalClassCheckins.toLocaleString("id-ID") : "Semua"}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
            <div>
              <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>Siswa yang Baru Scan Proyektor</span>
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                Auto-refresh tiap 20 detik. Nomor WhatsApp disembunyikan demi privasi.
              </p>
            </div>

            <div className="max-h-[380px] overflow-y-auto overflow-x-auto border border-line/15 rounded-md">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-cream border-b border-line/20 text-ink-muted">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Jam (WIB)</th>
                    <th className="py-2.5 px-3 font-semibold">Nama &amp; Kode</th>
                    <th className="py-2.5 px-3 font-semibold">Kelas / Asal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {recent.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-ink-muted">
                        Belum ada siswa yang memindai QR proyektor sesi ini.
                      </td>
                    </tr>
                  ) : (
                    recent.map((r) => (
                      <tr key={`${r.pass_code}-${r.created_at}`} className="hover:bg-cream/35">
                        <td className="py-2.5 px-3 font-mono text-ink-muted whitespace-nowrap">
                          {formatTimeWib(r.created_at)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-ink">{r.full_name}</div>
                          <div className="font-mono text-[11px] text-ink-muted">{r.pass_code}</div>
                        </td>
                        <td className="py-2.5 px-3 text-ink">
                          {r.origin}
                          {r.class_label ? (
                            <span className="ml-1.5 inline-block rounded bg-cream px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                              {r.class_label}
                            </span>
                          ) : null}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
