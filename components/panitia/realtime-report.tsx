"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Download,
  FileSpreadsheet,
  Lock,
  Maximize2,
  Minimize2,
  RefreshCw,
  Stamp,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ReportBoothRankRow,
  ReportRecentBoothVisit,
  RoleSummaryItem,
} from "@/lib/report-data";

type ReportPayload = {
  generatedAt: string;
  generatedAtWib: string;
  boothTarget: number;
  googleSheetsConfigured: boolean;
  summary: {
    totalRegistered: number;
    totalCheckedIn: number;
    day1Total: number;
    day2Total: number;
    hari1Only: number;
    hari2Only: number;
    keduanyaCount: number;
    externalCount: number;
    boothVisitsCount: number;
    boothCompletedCount: number;
    proposalCount: number;
    guestbookCount: number;
    guestbookFeaturedCount: number;
    averageRating: number;
  };
  byRole: RoleSummaryItem[];
  boothRanking: ReportBoothRankRow[];
  doorprizeCandidates: Array<{
    passCode: string;
    fullName: string;
    origin: string;
    role: string;
    boothCount: number;
  }>;
  recentBoothVisits: ReportRecentBoothVisit[];
};

function formatClockWib(iso: string): string {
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

export function RealtimeReport() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [dbConfigured, setDbConfigured] = useState(true);

  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [report, setReport] = useState<ReportPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/panitia/laporan", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as ReportPayload & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memuat laporan realtime.");
        return;
      }
      setReport(data);
    } catch {
      setErrorMsg("Koneksi ke server terganggu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/panitia/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean; dbConfigured?: boolean }) => {
        setAuthenticated(Boolean(data.authenticated));
        setDbConfigured(data.dbConfigured !== false);
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (authenticated && dbConfigured) {
      fetchReport();
    }
  }, [authenticated, dbConfigured, fetchReport]);

  useEffect(() => {
    if (!authenticated || !dbConfigured || !autoRefresh) return;
    const id = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        fetchReport();
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [authenticated, dbConfigured, autoRefresh, fetchReport]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (authBusy) return;
    setAuthError(null);
    setAuthBusy(true);
    try {
      const res = await fetch("/api/panitia/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "PIN panitia tidak valid.");
        return;
      }
      setAuthenticated(true);
      setPin("");
    } catch {
      setAuthError("Gagal menghubungi server.");
    } finally {
      setAuthBusy(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted">
        Memeriksa sesi panitia…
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
              Login Laporan Panitia
            </h2>
            <p className="text-xs text-ink-muted">
              Masukkan PIN Panitia untuk melihat laporan langsung &amp; unduh Excel
            </p>
          </div>
        </div>

        {authError ? (
          <div className="mb-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            required
            placeholder="PIN Panitia BUF #11"
            className="h-12 w-full rounded-md border border-line/35 bg-white px-4 text-sm font-mono text-ink focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            disabled={authBusy}
            className="w-full min-h-[48px] rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm disabled:opacity-60"
          >
            {authBusy ? "Memverifikasi…" : "Buka Laporan Realtime"}
          </button>
        </form>
      </div>
    );
  }

  const s = report?.summary;
  const maxRoleCount = Math.max(1, ...(report?.byRole.map((r) => r.count) ?? [1]));
  const maxBoothVisits = Math.max(1, ...(report?.boothRanking.map((b) => b.visits) ?? [1]));

  return (
    <div
      className={cn(
        "space-y-6",
        fullscreen &&
          "fixed inset-0 z-[90] overflow-y-auto bg-cream p-5 sm:p-8"
      )}
    >
      {/* Bar Kontrol Laporan */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white p-4 sm:p-5 shadow-soft">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="font-display text-lg font-bold text-ink">
              Laporan Langsung Realtime BUF #11
            </h2>
          </div>
          <p className="text-xs text-ink-muted mt-0.5">
            {report
              ? `Pembaruan terakhir: ${report.generatedAtWib} WIB · Auto-refresh ${autoRefresh ? "aktif (30 detik)" : "jeda"}`
              : "Memuat ringkasan data langsung…"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={cn(
              "min-h-[38px] px-3 py-1.5 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5",
              autoRefresh
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-line/40 bg-cream text-ink-muted"
            )}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{autoRefresh ? "Auto 30d ON" : "Auto 30d OFF"}</span>
          </button>

          <button
            type="button"
            onClick={fetchReport}
            disabled={loading}
            className="min-h-[38px] px-3 py-1.5 rounded-md border border-line bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-white"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            <span>Segarkan</span>
          </button>

          <a
            href="/api/panitia/export?type=xlsx"
            className="min-h-[38px] px-3.5 py-1.5 rounded-md bg-ink hover:bg-ink-soft text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Unduh Excel (.xlsx)</span>
          </a>

          <button
            type="button"
            onClick={() => setFullscreen((v) => !v)}
            className="min-h-[38px] px-3 py-1.5 rounded-md border border-line/40 bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-cream"
          >
            {fullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Keluar Layar Penuh</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Mode Proyektor</span>
              </>
            )}
          </button>

          {!fullscreen ? (
            <Link
              href="/panitia/presensi"
              className="min-h-[38px] px-3 py-1.5 rounded-md border border-line/40 bg-white text-xs font-semibold text-ink-muted hover:text-ink inline-flex items-center gap-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard Data</span>
            </Link>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMsg}
        </div>
      ) : null}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Terdaftar", value: s?.totalRegistered ?? 0, sub: "Semua kategori" },
          { label: "Check-in Lokasi", value: s?.totalCheckedIn ?? 0, sub: "Verifikasi meja" },
          { label: "Total Scan Booth", value: s?.boothVisitsCount ?? 0, sub: "30 stand kampus" },
          {
            label: `Lolos ${report?.boothTarget ?? 5}+ Booth`,
            value: s?.boothCompletedCount ?? 0,
            sub: "Siap doorprize",
          },
          { label: "Unduh Proposal", value: s?.proposalCount ?? 0, sub: "Sponsor & kampus" },
          {
            label: "Rating Acara",
            value: s?.averageRating ? `${s.averageRating} / 5` : "–",
            sub: `${s?.guestbookCount ?? 0} kesan & pesan`,
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-line bg-white p-4 shadow-soft"
          >
            <div className="text-xs font-medium text-ink-muted">{card.label}</div>
            <div className="mt-1 font-display text-2xl sm:text-3xl font-bold text-ink">
              {typeof card.value === "number"
                ? card.value.toLocaleString("id-ID")
                : card.value}
            </div>
            <div className="mt-1 text-[11px] text-ink-muted">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Breakdown Kategori & Hari + Top 10 Booth */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-4">
            <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>Sebaran Per Kategori (Per Sheet)</span>
            </h3>
            <div className="space-y-3">
              {(report?.byRole ?? []).map((item) => {
                const pct = Math.round((item.count / maxRoleCount) * 100);
                return (
                  <div key={item.role} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{item.sheetName}</span>
                      <span className="font-mono text-ink-muted">
                        <strong className="text-ink">{item.count}</strong> daftar ·{" "}
                        {item.checkedIn} hadir
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream border border-line/15">
                      <div
                        className="h-full bg-ink transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-line/20 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-md bg-cream/60 p-2.5">
                <div className="text-[11px] text-ink-muted">Hari 1</div>
                <div className="font-display text-lg font-bold text-ink">
                  {s?.day1Total ?? 0}
                </div>
              </div>
              <div className="rounded-md bg-cream/60 p-2.5">
                <div className="text-[11px] text-ink-muted">Hari 2</div>
                <div className="font-display text-lg font-bold text-ink">
                  {s?.day2Total ?? 0}
                </div>
              </div>
              <div className="rounded-md bg-cream/60 p-2.5">
                <div className="text-[11px] text-ink-muted">Kedua Hari</div>
                <div className="font-display text-lg font-bold text-ink">
                  {s?.keduanyaCount ?? 0}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
            <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
              <Star className="h-4 w-4" />
              <span>Kandidat Lolos {report?.boothTarget ?? 5}+ Booth</span>
            </h3>
            {!report || report.doorprizeCandidates.length === 0 ? (
              <p className="text-xs text-ink-muted py-4 text-center">
                Belum ada peserta yang mencapai {report?.boothTarget ?? 5} booth.
              </p>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-line/10 text-xs">
                {report.doorprizeCandidates.map((c) => (
                  <div key={c.passCode} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-ink">{c.fullName}</div>
                      <div className="text-[11px] text-ink-muted">
                        {c.passCode} · {c.origin}
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-bold text-emerald-800">
                      {c.boothCount} booth
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-4">
            <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              <span>Top 10 Booth Kampus Teramai (Live)</span>
            </h3>
            <div className="space-y-2.5">
              {(report?.boothRanking ?? []).slice(0, 10).map((b, idx) => {
                const pct = Math.round((b.visits / maxBoothVisits) * 100);
                return (
                  <div key={b.slug} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">
                        #{idx + 1} {b.name}
                      </span>
                      <span className="font-mono font-bold text-ink">
                        {b.visits.toLocaleString("id-ID")} scan
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-cream border border-line/15">
                      <div
                        className="h-full bg-ink transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                <Stamp className="h-4 w-4" />
                <span>Aktivitas Scan Booth Terbaru</span>
              </h3>
              <a
                href="/api/panitia/export?type=xlsx"
                className="text-xs font-semibold text-ink hover:underline inline-flex items-center gap-1"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Excel Lengkap</span>
              </a>
            </div>
            {!report || report.recentBoothVisits.length === 0 ? (
              <p className="text-xs text-ink-muted py-4 text-center">
                Belum ada scan QR booth yang tercatat.
              </p>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-line/10 text-xs">
                {report.recentBoothVisits.map((v, idx) => (
                  <div
                    key={`${v.pass_code}-${v.campus_slug}-${idx}`}
                    className="py-2 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-semibold text-ink">{v.full_name}</span>{" "}
                      <span className="text-ink-muted">({v.origin})</span>{" "}
                      <span className="text-ink-muted">→</span>{" "}
                      <span className="font-semibold text-ink">{v.campus_name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-ink-muted shrink-0">
                      {formatClockWib(v.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
