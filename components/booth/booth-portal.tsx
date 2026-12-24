"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  Maximize2,
  Minimize2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Stamp,
  Users,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { visitDayLabel } from "@/lib/validation";
import { LocalQrCode } from "@/components/common/local-qr";

type BoothUniversity = {
  id: number;
  slug: string;
  name: string;
  category: string;
  monogram: string;
};

type BoothStats = {
  total_visits: number;
  day1_visits: number;
  day2_visits: number;
  external_visits: number;
};

type BoothVisitor = {
  pass_code: string;
  full_name: string;
  origin: string;
  role: string;
  visit_day: string;
  visited_at: string;
};

type LiveQrPayload = {
  qrUrl: string;
  windowIndex: number;
  secondsRemaining: number;
  rotateSeconds: number;
};

function formatTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function BoothPortal() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [dbConfigured, setDbConfigured] = useState(true);
  const [university, setUniversity] = useState<BoothUniversity | null>(null);

  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [stats, setStats] = useState<BoothStats>({
    total_visits: 0,
    day1_visits: 0,
    day2_visits: 0,
    external_visits: 0,
  });
  const [visitors, setVisitors] = useState<BoothVisitor[]>([]);
  const [liveQr, setLiveQr] = useState<LiveQrPayload | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [fullscreenQr, setFullscreenQr] = useState(false);

  const fetchPortalData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const res = await fetch("/api/booth/portal", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setUniversity(null);
        return;
      }
      const payload = (await res.json()) as {
        university?: BoothUniversity;
        stats?: BoothStats;
        visitors?: BoothVisitor[];
        liveQr?: LiveQrPayload;
        error?: string;
      };
      if (!res.ok) {
        setDataError(payload.error || "Gagal memuat data booth.");
        return;
      }
      if (payload.university) setUniversity(payload.university);
      if (payload.stats) setStats(payload.stats);
      if (Array.isArray(payload.visitors)) setVisitors(payload.visitors);
      if (payload.liveQr) {
        setLiveQr(payload.liveQr);
        setSecondsLeft(payload.liveQr.secondsRemaining);
      }
    } catch {
      setDataError("Koneksi ke server terganggu.");
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Refresh khusus QR dinamis (stateless, 0 query DB) saat pergantian menit
  const refreshLiveQrOnly = useCallback(async () => {
    try {
      const res = await fetch("/api/booth/live", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setUniversity(null);
        return;
      }
      if (!res.ok) return;
      const payload = (await res.json()) as LiveQrPayload;
      if (payload.qrUrl) {
        setLiveQr(payload);
        setSecondsLeft(payload.secondsRemaining);
      }
    } catch {
      /* abaikan glitch sesaat */
    }
  }, []);

  useEffect(() => {
    fetch("/api/booth/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          university?: BoothUniversity | null;
          dbConfigured?: boolean;
        }) => {
          setAuthenticated(Boolean(data.authenticated));
          setUniversity(data.university ?? null);
          setDbConfigured(data.dbConfigured !== false);
        }
      )
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (authenticated && dbConfigured) {
      fetchPortalData();
    }
  }, [authenticated, dbConfigured, fetchPortalData]);

  // Countdown 1 detik + rotasi otomatis tepat di batas menit tanpa menyentuh DB
  useEffect(() => {
    if (!authenticated) return;
    const timer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          refreshLiveQrOnly();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [authenticated, refreshLiveQrOnly]);

  // Auto-refresh statistik booth hemat DB setiap 45 detik hanya saat tab terlihat
  useEffect(() => {
    if (!authenticated || !dbConfigured) return;
    const poll = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchPortalData();
      }
    }, 45_000);
    return () => window.clearInterval(poll);
  }, [authenticated, dbConfigured, fetchPortalData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthBusy(true);

    try {
      const res = await fetch("/api/booth/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        university?: BoothUniversity;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "PIN Kepala Booth tidak valid.");
        return;
      }
      setAuthenticated(true);
      setUniversity(data.university ?? null);
      setPin("");
    } catch {
      setAuthError("Gagal menghubungi server.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/booth/auth", { method: "DELETE" });
    setAuthenticated(false);
    setUniversity(null);
    setLiveQr(null);
    setVisitors([]);
  }

  if (checkingAuth) {
    return (
      <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted">
        Memeriksa sesi Kepala Booth…
      </div>
    );
  }

  if (!authenticated || !university) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-7 sm:p-9 shadow-soft">
        <div className="flex items-center gap-3 mb-4">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-cream border border-line/20 text-ink">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Login Kepala Booth Kampus
            </h2>
            <p className="text-xs text-ink-muted">
              Akses terpisah per universitas untuk Live QR &amp; data kunjungan
            </p>
          </div>
        </div>

        <p className="text-sm text-ink-muted mb-5">
          Masukkan <strong className="text-ink">PIN Akses Khusus Kampus</strong> dari panitia BUF #11 untuk menampilkan QR dinamis 1-menit dan memantau jumlah pengunjung booth kamu.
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
            <label htmlFor="booth-pin" className="block text-sm font-semibold text-ink mb-1.5">
              PIN Kepala Booth
            </label>
            <input
              id="booth-pin"
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value.toUpperCase())}
              required
              autoComplete="current-password"
              placeholder="Contoh: BTH-XXXXXX"
              className="h-12 w-full rounded-md border border-line/35 bg-white px-4 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={authBusy}
            className="w-full min-h-[48px] rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm transition-colors disabled:opacity-60"
          >
            {authBusy ? "Memverifikasi…" : "Masuk ke Portal Booth"}
          </button>
        </form>

        <div className="mt-5 flex items-center gap-2 text-xs text-ink-muted">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Setiap kampus terisolasi hanya pada data kunjungan standnya sendiri.</span>
        </div>
      </div>
    );
  }

  const rotateTotal = liveQr?.rotateSeconds ?? 60;
  const pctLeft = Math.max(0, Math.min(100, Math.round((secondsLeft / rotateTotal) * 100)));

  return (
    <div className="space-y-6">
      {/* Mode Layar Penuh Live QR untuk ditaruh di meja booth */}
      {fullscreenQr && liveQr ? (
        <div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-cream p-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label={`Live QR ${university.name}`}
        >
          <button
            type="button"
            onClick={() => setFullscreenQr(false)}
            className="absolute right-5 top-5 min-h-[44px] px-4 py-2 rounded-md border border-line bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5 shadow-soft"
          >
            <Minimize2 className="h-4 w-4" />
            <span>Tutup Layar Penuh</span>
          </button>

          <span className="text-xs font-bold uppercase tracking-widest text-ink-muted">
            Scan Stempel Booth · BUF #11
          </span>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-ink">
            {university.name}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {stats.total_visits.toLocaleString("id-ID")} pengunjung tercatat
          </p>

          <div className="my-6 rounded-2xl border-2 border-line bg-white p-5 shadow-xl">
            <LocalQrCode value={liveQr.qrUrl} alt={`Live QR ${university.name}`} size={280} />
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                QR berganti otomatis
              </span>
              <span className="font-mono">{secondsLeft} detik</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white border border-line/20">
              <div
                className="h-full bg-ink transition-all duration-700"
                style={{ width: `${pctLeft}%` }}
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Header Identitas Kampus */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-white p-5 shadow-soft">
        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-ink text-white font-display font-bold text-base">
            {university.monogram}
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Portal Kepala Booth · {university.category}
            </span>
            <h2 className="font-display text-xl font-bold text-ink leading-tight">
              {university.name}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              fetchPortalData();
              refreshLiveQrOnly();
            }}
            disabled={loadingData}
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-white"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loadingData && "animate-spin")} />
            <span>Segarkan Data</span>
          </button>
          <Link
            href={`/directory/${university.slug}`}
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line/30 bg-white text-xs font-semibold text-ink inline-flex items-center hover:bg-cream"
          >
            Profil Kampus →
          </Link>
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

      {dataError ? (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {dataError}
        </div>
      ) : null}

      {/* Grid Utama: Live QR Dinamis 1 Menit + Statistik & Pengunjung */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Kolom Kiri: Live Rotating QR */}
        <div className="lg:col-span-5 rounded-xl border-2 border-line bg-white p-6 shadow-soft flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">
            <QrCode className="h-3.5 w-3.5" />
            Live QR Anti-Titip-Scan (Berputar 60 Detik)
          </span>
          <p className="mt-2 text-xs text-ink-muted max-w-xs">
            Tampilkan QR ini di layar HP/tablet/laptop meja booth. Kode otomatis berganti setiap 1 menit sehingga foto yang disebar lewat chat tidak dapat digunakan.
          </p>

          <div className="my-5 rounded-xl border border-line/30 bg-cream/35 p-4">
            {liveQr ? (
              <LocalQrCode
                value={liveQr.qrUrl}
                alt={`Live QR ${university.name}`}
                size={220}
              />
            ) : (
              <div className="h-[220px] w-[220px] grid place-items-center text-xs text-ink-muted">
                Memuat QR…
              </div>
            )}
          </div>

          <div className="w-full max-w-xs space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                Ganti kode otomatis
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
            onClick={() => setFullscreenQr(true)}
            disabled={!liveQr}
            className="mt-5 w-full min-h-[44px] px-4 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Maximize2 className="h-4 w-4" />
            <span>Buka Mode Layar Penuh</span>
          </button>
        </div>

        {/* Kolom Kanan: Ringkasan & Tabel Pengunjung Booth */}
        <div className="lg:col-span-7 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total Pengunjung", value: stats.total_visits },
              { label: "Hari ke-1", value: stats.day1_visits },
              { label: "Hari ke-2", value: stats.day2_visits },
              { label: "Tamu Eksternal", value: stats.external_visits },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-line bg-white p-4 shadow-soft"
              >
                <div className="text-xs font-medium text-ink-muted">{item.label}</div>
                <div className="mt-1 font-display text-2xl font-bold text-ink">
                  {item.value.toLocaleString("id-ID")}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span>Daftar Pengunjung Booth {university.monogram}</span>
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Menampilkan hingga 100 scan terbaru. Demi privasi, nomor WhatsApp peserta disembunyikan.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink">
                <Stamp className="h-3 w-3" />
                {stats.total_visits} total
              </span>
            </div>

            <div className="max-h-[420px] overflow-y-auto overflow-x-auto border border-line/15 rounded-md">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-cream border-b border-line/20 text-ink-muted">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Waktu Scan</th>
                    <th className="py-2.5 px-3 font-semibold">Peserta</th>
                    <th className="py-2.5 px-3 font-semibold">Asal / Kelas</th>
                    <th className="py-2.5 px-3 font-semibold">Hari</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/10">
                  {visitors.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-ink-muted">
                        Belum ada pengunjung yang memindai QR booth {university.name}.
                      </td>
                    </tr>
                  ) : (
                    visitors.map((v) => (
                      <tr key={v.pass_code} className="hover:bg-cream/35">
                        <td className="py-2.5 px-3 text-ink-muted whitespace-nowrap">
                          {formatTime(v.visited_at)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-ink">{v.full_name}</div>
                          <div className="font-mono text-[11px] text-ink-muted">
                            {v.pass_code}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-ink">{v.origin}</div>
                          <div className="text-[11px] text-ink-muted">{v.role}</div>
                        </td>
                        <td className="py-2.5 px-3 text-ink-muted whitespace-nowrap">
                          {visitDayLabel(v.visit_day)}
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
