"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  Printer,
  QrCode,
  RefreshCw,
  Search,
  UserCheck,
  Copy,
  Check,
  Eye,
  EyeOff,
  Star,
  Trash2,
  Stamp,
} from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ATTENDANCE_ROLES, proposalLabel, visitDayLabel } from "@/lib/validation";
import { LocalQrCode } from "@/components/common/local-qr";

type AttendanceRow = {
  id: string;
  pass_code: string;
  full_name: string;
  origin: string;
  role: string;
  visit_day: string;
  phone: string | null;
  interest: string | null;
  checked_in: boolean;
  checked_in_at: string | null;
  created_at: string;
};

type ProposalRow = {
  id: string;
  full_name: string;
  organization: string;
  whatsapp: string;
  proposal_type: string;
  notes: string | null;
  created_at: string;
};

type GuestbookRow = {
  id: string;
  rating: number;
  message: string;
  is_featured: boolean;
  created_at: string;
};

type BoothRow = {
  id: number;
  slug: string;
  name: string;
  category: string;
  monogram: string;
  visits: number;
  boothPin?: string;
  portalUrl?: string;
  qrUrl: string;
};

type BoothParticipantRow = {
  pass_code: string;
  full_name: string;
  origin: string;
  role: string;
  booth_count: number;
  last_visit_at: string | null;
  completed: boolean;
};

type Stats = {
  total_registered: number;
  total_checked_in: number;
  day1_count: number;
  day2_count: number;
  external_count: number;
  proposal_count: number;
  guestbook_count: number;
  guestbook_featured_count: number;
  booth_visits_count: number;
  booth_completed_count: number;
};

type DeleteTarget = {
  kind: "attendance" | "proposal" | "guestbook";
  keyValue: string;
  label: string;
} | null;

function formatTime(iso: string | null): string {
  if (!iso) return "–";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function PresensiDashboard() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [pinConfigured, setPinConfigured] = useState(true);
  const [dbConfigured, setDbConfigured] = useState(true);

  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<"presensi" | "booth" | "proposal" | "kesan-pesan" | "qr">("presensi");
  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [guestbookStatusFilter, setGuestbookStatusFilter] = useState<"all" | "featured" | "hidden">("all");
  const [onlyCompletedBooths, setOnlyCompletedBooths] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>({
    total_registered: 0,
    total_checked_in: 0,
    day1_count: 0,
    day2_count: 0,
    external_count: 0,
    proposal_count: 0,
    guestbook_count: 0,
    guestbook_featured_count: 0,
    booth_visits_count: 0,
    booth_completed_count: 0,
  });
  const [attendances, setAttendances] = useState<AttendanceRow[]>([]);
  const [proposals, setProposals] = useState<ProposalRow[]>([]);
  const [guestbookItems, setGuestbookItems] = useState<GuestbookRow[]>([]);
  const [boothTarget, setBoothTarget] = useState<number>(5);
  const [booths, setBooths] = useState<BoothRow[]>([]);
  const [boothParticipants, setBoothParticipants] = useState<BoothParticipantRow[]>([]);

  const [quickCode, setQuickCode] = useState(initialCode);
  const [manualCheckInDay, setManualCheckInDay] = useState<"hari-1" | "hari-2">("hari-1");
  const [quickStatus, setQuickStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [togglingGuestbookId, setTogglingGuestbookId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [sheetsPanelOpen, setSheetsPanelOpen] = useState(false);
  const [sheetsInfo, setSheetsInfo] = useState<{
    configured: boolean;
    webhookUrlMasked: string | null;
    appsScriptCode: string;
  } | null>(null);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [sheetsStatus, setSheetsStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [projectorPin, setProjectorPin] = useState<string>("");
  const [projectorUrl, setProjectorUrl] = useState<string>(`${site.url}/proyektor`);

  const fetchDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (dayFilter !== "all") params.set("day", dayFilter);
      if (roleFilter !== "all") params.set("role", roleFilter);

      const gbParams = new URLSearchParams();
      if (search.trim()) gbParams.set("q", search.trim());
      if (guestbookStatusFilter !== "all") gbParams.set("status", guestbookStatusFilter);

      const boothParams = new URLSearchParams();
      if (search.trim()) boothParams.set("q", search.trim());
      if (onlyCompletedBooths) boothParams.set("completed", "true");

      const [res, gbRes, boothRes, sheetsRes] = await Promise.all([
        fetch(`/api/panitia/presensi?${params.toString()}`, { cache: "no-store" }),
        fetch(`/api/panitia/kesan-pesan?${gbParams.toString()}`, { cache: "no-store" }),
        fetch(`/api/panitia/booth?${boothParams.toString()}`, { cache: "no-store" }),
        fetch("/api/panitia/sheets-sync", { cache: "no-store" }),
      ]);

      if (res.status === 401 || gbRes.status === 401 || boothRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      const payload = (await res.json()) as {
        stats?: Stats;
        attendances?: AttendanceRow[];
        proposals?: ProposalRow[];
        projectorPin?: string;
        projectorUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setDataError(payload.error || "Gagal memuat data.");
        return;
      }
      if (payload.stats) setStats(payload.stats);
      if (payload.attendances) setAttendances(payload.attendances);
      if (payload.proposals) setProposals(payload.proposals);
      if (payload.projectorPin) setProjectorPin(payload.projectorPin);
      if (payload.projectorUrl) setProjectorUrl(payload.projectorUrl);

      if (gbRes.ok) {
        const gbPayload = (await gbRes.json()) as { items?: GuestbookRow[] };
        if (Array.isArray(gbPayload.items)) setGuestbookItems(gbPayload.items);
      }
      if (boothRes.ok) {
        const boothPayload = (await boothRes.json()) as {
          target?: number;
          booths?: BoothRow[];
          participants?: BoothParticipantRow[];
        };
        if (typeof boothPayload.target === "number") setBoothTarget(boothPayload.target);
        if (Array.isArray(boothPayload.booths)) setBooths(boothPayload.booths);
        if (Array.isArray(boothPayload.participants)) {
          setBoothParticipants(boothPayload.participants);
        }
      }
      if (sheetsRes.ok) {
        const sPayload = (await sheetsRes.json()) as {
          configured?: boolean;
          webhookUrlMasked?: string | null;
          appsScriptCode?: string;
        };
        if (typeof sPayload.configured === "boolean") {
          setSheetsInfo({
            configured: sPayload.configured,
            webhookUrlMasked: sPayload.webhookUrlMasked ?? null,
            appsScriptCode: sPayload.appsScriptCode ?? "",
          });
        }
      }
    } catch {
      setDataError("Koneksi ke server terganggu.");
    } finally {
      setLoadingData(false);
    }
  }, [search, dayFilter, roleFilter, guestbookStatusFilter, onlyCompletedBooths]);

  useEffect(() => {
    fetch("/api/panitia/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          pinConfigured?: boolean;
          dbConfigured?: boolean;
        }) => {
          setAuthenticated(Boolean(data.authenticated));
          setPinConfigured(data.pinConfigured !== false);
          setDbConfigured(data.dbConfigured !== false);
        }
      )
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (authenticated && dbConfigured) {
      fetchDashboard();
    }
  }, [authenticated, dbConfigured, fetchDashboard]);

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
        setAuthError(data.error || "PIN tidak valid.");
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

  async function handleLogout() {
    await fetch("/api/panitia/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  async function handleToggleCheckIn(
    passCode: string,
    checkedIn: boolean,
    dayOverride?: "hari-1" | "hari-2"
  ) {
    setTogglingCode(passCode);
    setQuickStatus(null);
    const chosenDay = dayOverride ?? manualCheckInDay;
    try {
      const res = await fetch("/api/panitia/presensi", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passCode,
          checkedIn,
          sessionDay: checkedIn ? chosenDay : undefined,
        }),
      });
      const data = (await res.json()) as {
        record?: { pass_code: string; full_name: string; checked_in: boolean; visit_day?: string };
        error?: string;
      };
      if (!res.ok || !data.record) {
        setQuickStatus({ ok: false, msg: data.error || "Gagal memperbarui status." });
        return;
      }
      setQuickStatus({
        ok: true,
        msg: `${data.record.full_name} (${data.record.pass_code}) ditandai ${
          data.record.checked_in
            ? `HADIR (${visitDayLabel(data.record.visit_day || chosenDay)})`
            : "belum check-in"
        }.`,
      });
      setQuickCode("");
      await fetchDashboard();
    } catch {
      setQuickStatus({ ok: false, msg: "Gagal menghubungi server." });
    } finally {
      setTogglingCode(null);
    }
  }

  async function handleToggleGuestbook(id: string, isFeatured: boolean) {
    setTogglingGuestbookId(id);
    try {
      const res = await fetch("/api/panitia/kesan-pesan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isFeatured }),
      });
      if (res.ok) {
        await fetchDashboard();
      }
    } finally {
      setTogglingGuestbookId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDataError(null);
    try {
      const res =
        deleteTarget.kind === "guestbook"
          ? await fetch("/api/panitia/kesan-pesan", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: deleteTarget.keyValue }),
            })
          : await fetch("/api/panitia/presensi", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(
                deleteTarget.kind === "proposal"
                  ? { type: "proposal", id: deleteTarget.keyValue }
                  : { type: "attendance", passCode: deleteTarget.keyValue }
              ),
            });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setDataError(err.error || "Gagal menghapus data.");
        return;
      }
      if (deleteTarget.kind === "guestbook") {
        setGuestbookItems((prev) =>
          prev.filter((item) => String(item.id) !== deleteTarget.keyValue)
        );
      } else if (deleteTarget.kind === "proposal") {
        setProposals((prev) =>
          prev.filter((item) => String(item.id) !== deleteTarget.keyValue)
        );
      } else {
        setAttendances((prev) =>
          prev.filter((item) => item.pass_code !== deleteTarget.keyValue)
        );
        setBoothParticipants((prev) =>
          prev.filter((item) => item.pass_code !== deleteTarget.keyValue)
        );
      }
      setDeleteTarget(null);
      await fetchDashboard();
    } catch {
      setDataError("Koneksi ke server terganggu saat menghapus data.");
    } finally {
      setDeleting(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(url);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch {
      /* ignore */
    }
  }

  async function handleSyncGoogleSheets() {
    if (syncingSheets) return;
    setSyncingSheets(true);
    setSheetsStatus(null);
    try {
      const res = await fetch("/api/panitia/sheets-sync", { method: "POST" });
      const data = (await res.json()) as {
        synced?: boolean;
        updatedSheets?: number;
        generatedAtWib?: string;
        error?: string;
      };
      if (!res.ok || !data.synced) {
        setSheetsStatus({
          ok: false,
          msg: data.error || "Gagal menyinkronkan ke Google Sheets.",
        });
        return;
      }
      setSheetsStatus({
        ok: true,
        msg: `Berhasil menyinkronkan ${data.updatedSheets ?? 11} sheet ke Google Sheets (${data.generatedAtWib ?? "baru saja"} WIB).`,
      });
    } catch {
      setSheetsStatus({ ok: false, msg: "Koneksi terganggu saat menghubungi server." });
    } finally {
      setSyncingSheets(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted shadow-soft">
        Memeriksa sesi panitia…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-lg border border-line bg-white p-7 sm:p-9 shadow-soft">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-cream text-ink border border-line/20">
          <Lock className="h-5 w-5" aria-hidden />
        </div>
        <h2 className="mt-4 text-center font-display text-xl font-semibold text-ink">
          Akses Khusus Panitia BUF #11
        </h2>
        <p className="mt-1.5 text-center text-sm text-ink-muted">
          Masukkan PIN panitia untuk melihat rekap presensi, pengunduh proposal, dan melakukan check-in peserta.
        </p>

        {!pinConfigured ? (
          <div className="mt-5 rounded-md border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
            <strong>PANITIA_PIN belum diatur.</strong> Tambahkan variabel{" "}
            <code>PANITIA_PIN</code> (minimal 6 karakter), <code>DATABASE_URL</code>, dan{" "}
            <code>PANITIA_SESSION_SECRET</code> di Environment Variables Vercel.
          </div>
        ) : null}

        {authError ? (
          <div
            role="alert"
            className="mt-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label htmlFor="panitia-pin" className="block text-sm font-semibold text-ink mb-1.5">
              PIN Panitia
            </label>
            <input
              id="panitia-pin"
              type="password"
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Masukkan PIN"
              className="h-11 w-full rounded-md border border-line/30 bg-cream/40 px-4 text-sm text-ink focus:border-ink focus:outline-none focus-ring"
            />
          </div>
          <button
            type="submit"
            disabled={authBusy || !pinConfigured}
            className="btn-primary w-full disabled:opacity-50"
          >
            {authBusy ? "Memverifikasi…" : "Masuk Dashboard Panitia"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Aksi */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-white p-4 sm:p-5 shadow-soft">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Rekap Data Lapangan BUF #11
          </h2>
          <p className="text-xs text-ink-muted">
            {dbConfigured
              ? "Terhubung ke Neon Postgres · Query terparameterisasi & ekspor CSV aman"
              : "DATABASE_URL belum terpasang di environment server"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/panitia/laporan"
            className="min-h-[40px] px-3.5 py-2 rounded-md bg-ink hover:bg-ink-soft text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Laporan Realtime</span>
          </Link>
          <a
            href="/api/panitia/export?type=xlsx"
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel (.xlsx)</span>
          </a>
          <button
            type="button"
            onClick={() => setSheetsPanelOpen((v) => !v)}
            className={cn(
              "min-h-[40px] px-3.5 py-2 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5",
              sheetsInfo?.configured
                ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-line bg-cream text-ink hover:bg-white"
            )}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>{sheetsInfo?.configured ? "Google Sheets (Aktif)" : "Setup Google Sheets"}</span>
          </button>
          <button
            type="button"
            onClick={fetchDashboard}
            disabled={loadingData}
            className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5 hover:bg-white"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loadingData && "animate-spin")} />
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

      {/* Panel Google Sheets Auto-Sync */}
      {sheetsPanelOpen ? (
        <div className="rounded-lg border border-line bg-white p-5 sm:p-6 shadow-soft space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                <span>Sinkronisasi Otomatis Google Sheets (11 Tab Kategori &amp; Laporan)</span>
              </h3>
              <p className="text-xs text-ink-muted mt-1 max-w-2xl">
                {sheetsInfo?.configured
                  ? `Terhubung ke webhook ${sheetsInfo.webhookUrlMasked}. Setiap presensi, scan booth, proposal, kesan pesan, dan penghapusan otomatis tersinkronisasi (cooldown 15 detik anti-limit Google).`
                  : "Setiap data langsung dipisah menjadi 11 sheet: Laporan Realtime, Semua Presensi, Siswa Kelas XII, Siswa Kelas X-XI, Tamu Eksternal, Perwakilan Kampus, Calon Sponsor, Rekap 30 Booth, Stempel Peserta, Unduh Proposal, dan Kesan & Pesan."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {sheetsInfo?.configured ? (
                <button
                  type="button"
                  onClick={handleSyncGoogleSheets}
                  disabled={syncingSheets}
                  className="min-h-[40px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", syncingSheets && "animate-spin")} />
                  <span>{syncingSheets ? "Menyinkronkan…" : "Sinkronkan Sekarang"}</span>
                </button>
              ) : null}
              {sheetsInfo?.appsScriptCode ? (
                <button
                  type="button"
                  onClick={() => copyUrl(sheetsInfo.appsScriptCode)}
                  className="min-h-[40px] px-4 py-2 rounded-md border border-line bg-cream hover:bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                >
                  {copiedLink === sheetsInfo.appsScriptCode ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Script Apps Script Disalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin Script Google Apps Script (.gs)</span>
                    </>
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {sheetsStatus ? (
            <div
              className={cn(
                "rounded-md border px-3.5 py-2.5 text-xs font-semibold",
                sheetsStatus.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              )}
            >
              {sheetsStatus.msg}
            </div>
          ) : null}

          <ol className="list-decimal list-inside space-y-1 text-xs text-ink-muted bg-cream/40 rounded-md p-3.5 border border-line/15">
            <li>Buka Google Sheet baru panitia → menu <strong>Ekstensi → Apps Script</strong>.</li>
            <li>Klik tombol <strong>Salin Script Google Apps Script</strong> di atas, tempelkan, lalu simpan.</li>
            <li>Klik <strong>Terapkan (Deploy) → Deployment baru → Aplikasi Web</strong> (Akses: <em>Siapa saja / Anyone</em>).</li>
            <li>Salin URL Web App (<code className="font-mono">https://script.google.com/.../exec</code>) ke Environment Variable Vercel bernama <code className="font-mono">GSHEET_WEBHOOK_URL</code> lalu redeploy.</li>
          </ol>
        </div>
      ) : null}

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Terdaftar", value: stats.total_registered },
          { label: "Check-in Lokasi", value: stats.total_checked_in },
          { label: "Scan Booth", value: stats.booth_visits_count },
          { label: "Capai 5 Booth", value: stats.booth_completed_count },
          { label: "Hadir Hari 1", value: stats.day1_count },
          { label: "Hadir Hari 2", value: stats.day2_count },
          { label: "Peserta Eksternal", value: stats.external_count },
          { label: "Unduh Proposal", value: stats.proposal_count },
          { label: "Kesan & Pesan", value: stats.guestbook_count },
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

      {/* Quick Check-in Meja Registrasi */}
      <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (quickCode.trim()) {
              handleToggleCheckIn(quickCode.trim().toUpperCase(), true, manualCheckInDay);
            }
          }}
          className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
        >
          <div className="flex-1">
            <label htmlFor="quick-code" className="block text-xs font-semibold text-ink mb-1.5">
              Check-in Manual Meja Panitia (bantuan HP bermasalah / tamu eksternal)
            </label>
            <input
              id="quick-code"
              type="text"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value.toUpperCase())}
              placeholder="Contoh: BUF11-7F3K2A"
              className="h-11 w-full rounded-md border border-line/30 bg-cream/40 px-4 text-sm font-mono uppercase text-ink focus:border-ink focus:outline-none"
            />
          </div>
          <div className="sm:w-44">
            <label htmlFor="manual-checkin-day" className="block text-xs font-semibold text-ink mb-1.5">
              Sesi Check-in Manual
            </label>
            <select
              id="manual-checkin-day"
              value={manualCheckInDay}
              onChange={(e) => setManualCheckInDay(e.target.value as "hari-1" | "hari-2")}
              className="h-11 w-full rounded-md border border-line/30 bg-white px-3 text-xs font-semibold text-ink"
            >
              <option value="hari-1">Hari 1 (19 Jan)</option>
              <option value="hari-2">Hari 2 (20 Jan)</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={!quickCode.trim() || togglingCode !== null}
            className="min-h-[44px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <UserCheck className="h-4 w-4" />
            <span>Tandai Hadir</span>
          </button>
        </form>
        {quickStatus ? (
          <p
            className={cn(
              "mt-2.5 text-xs font-semibold",
              quickStatus.ok ? "text-emerald-700" : "text-red-700"
            )}
          >
            {quickStatus.msg}
          </p>
        ) : null}
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg border border-line bg-white p-1 gap-1">
          {[
            { id: "presensi", label: `Presensi (${stats.total_registered})` },
            { id: "booth", label: `Booth & 30 QR (${stats.booth_visits_count})` },
            { id: "proposal", label: `Proposal (${stats.proposal_count})` },
            { id: "kesan-pesan", label: `Kesan & Pesan (${stats.guestbook_count})` },
            { id: "qr", label: "Poster QR" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                "px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors",
                tab === t.id ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "booth" ? (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/panitia/export?type=booth-ranking"
              className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV (Rekap Booth)</span>
            </a>
            <a
              href="/api/panitia/export?type=booth-stamps"
              className="min-h-[40px] px-3.5 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV (Stempel)</span>
            </a>
          </div>
        ) : tab !== "qr" ? (
          <a
            href={`/api/panitia/export?type=${tab}`}
            className="min-h-[40px] px-4 py-2 rounded-md border border-line bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              Export CSV (
              {tab === "proposal"
                ? "Proposal"
                : tab === "kesan-pesan"
                  ? "Kesan & Pesan"
                  : "Presensi"}
              )
            </span>
          </a>
        ) : null}
      </div>

      {dataError ? (
        <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {dataError}
        </div>
      ) : null}

      {/* Tab 1: Data Presensi */}
      {tab === "presensi" ? (
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-6 relative">
              <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, asal sekolah/kelas, atau kode hadir…"
                className="h-11 w-full rounded-md border border-line/30 bg-cream/30 pl-10 pr-4 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div className="md:col-span-3">
              <select
                value={dayFilter}
                onChange={(e) => setDayFilter(e.target.value)}
                className="h-11 w-full rounded-md border border-line/30 bg-white px-3 text-xs font-medium text-ink"
              >
                <option value="all">Semua Status Hari</option>
                <option value="belum">Belum Check-in</option>
                <option value="hari-1">Hadir Hari 1 (19 Jan)</option>
                <option value="hari-2">Hadir Hari 2 (20 Jan)</option>
                <option value="keduanya">Hadir Kedua Hari</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-11 w-full rounded-md border border-line/30 bg-white px-3 text-xs font-medium text-ink"
              >
                <option value="all">Semua Kategori</option>
                {ATTENDANCE_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-3 pr-3">Kode</th>
                  <th className="py-3 pr-3">Nama &amp; Asal</th>
                  <th className="py-3 pr-3">Kategori</th>
                  <th className="py-3 pr-3">Kehadiran</th>
                  <th className="py-3 pr-3">Minat / WA</th>
                  <th className="py-3 text-right">Status Lokasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/20">
                {attendances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-ink-muted">
                      Belum ada data presensi yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  attendances.map((row) => (
                    <tr key={row.pass_code} className="align-top">
                      <td className="py-3 pr-3 font-mono text-xs font-bold text-ink whitespace-nowrap">
                        {row.pass_code}
                        <div className="text-[11px] font-sans font-normal text-ink-muted mt-0.5">
                          {formatTime(row.created_at)}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-ink">{row.full_name}</div>
                        <div className="text-xs text-ink-muted">{row.origin}</div>
                      </td>
                      <td className="py-3 pr-3 text-xs text-ink">{row.role}</td>
                      <td className="py-3 pr-3 text-xs whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold border",
                            row.visit_day === "belum" || !row.checked_in
                              ? "border-amber-200 bg-amber-50 text-amber-900"
                              : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          )}
                        >
                          {visitDayLabel(row.visit_day)}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-xs text-ink-muted">
                        <div>{row.interest || "–"}</div>
                        {row.phone ? <div className="font-mono mt-0.5">{row.phone}</div> : null}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={togglingCode === row.pass_code}
                            onClick={() =>
                              handleToggleCheckIn(row.pass_code, !row.checked_in, manualCheckInDay)
                            }
                            title={
                              row.checked_in
                                ? "Klik untuk batalkan check-in"
                                : `Check-in manual untuk ${manualCheckInDay === "hari-1" ? "Hari 1" : "Hari 2"}`
                            }
                            className={cn(
                              "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 border transition-colors",
                              row.checked_in
                                ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                                : "bg-cream border-line/40 text-ink hover:bg-ink hover:text-white"
                            )}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {row.checked_in
                                ? "Hadir"
                                : `Check-in ${manualCheckInDay === "hari-1" ? "H1" : "H2"}`}
                            </span>
                          </button>

                          <button
                            type="button"
                            aria-label={`Hapus presensi ${row.full_name}`}
                            onClick={() =>
                              setDeleteTarget({
                                kind: "attendance",
                                keyValue: row.pass_code,
                                label: `${row.full_name} (${row.pass_code})`,
                              })
                            }
                            className="p-1.5 rounded-md border border-line/30 bg-white text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Pengunduh Proposal */}
      {tab === "proposal" ? (
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-4">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama PIC atau nama instansi…"
              className="h-11 w-full rounded-md border border-line/30 bg-cream/30 pl-10 pr-4 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-3 pr-3">Waktu</th>
                  <th className="py-3 pr-3">Nama PIC</th>
                  <th className="py-3 pr-3">Perusahaan / Kampus</th>
                  <th className="py-3 pr-3">Proposal</th>
                  <th className="py-3 pr-3">Catatan</th>
                  <th className="py-3 text-right">Follow-up WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/20">
                {proposals.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-ink-muted">
                      Belum ada pengunduh proposal yang tercatat.
                    </td>
                  </tr>
                ) : (
                  proposals.map((row) => {
                    const waDigits = row.whatsapp.replace(/[^\d]/g, "");
                    return (
                      <tr key={row.id} className="align-top">
                        <td className="py-3 pr-3 text-xs text-ink-muted whitespace-nowrap">
                          {formatTime(row.created_at)}
                        </td>
                        <td className="py-3 pr-3 font-semibold text-ink">{row.full_name}</td>
                        <td className="py-3 pr-3 text-ink">{row.organization}</td>
                        <td className="py-3 pr-3 text-xs font-medium text-ink">
                          {proposalLabel(row.proposal_type)}
                        </td>
                        <td className="py-3 pr-3 text-xs text-ink-muted">{row.notes || "–"}</td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <a
                              href={`https://wa.me/${waDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold inline-flex items-center gap-1 hover:bg-ink-soft"
                            >
                              Chat {row.whatsapp} ↗
                            </a>
                            <button
                              type="button"
                              aria-label={`Hapus data proposal ${row.full_name}`}
                              onClick={() =>
                                setDeleteTarget({
                                  kind: "proposal",
                                  keyValue: String(row.id),
                                  label: `${row.full_name} — ${row.organization}`,
                                })
                              }
                              className="p-1.5 rounded-md border border-line/30 bg-white text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Tab 3: Kesan & Pesan */}
      {tab === "kesan-pesan" ? (
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari isi kesan & pesan…"
                className="h-11 w-full rounded-md border border-line/30 bg-cream/30 pl-10 pr-4 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={guestbookStatusFilter}
                onChange={(e) =>
                  setGuestbookStatusFilter(e.target.value as typeof guestbookStatusFilter)
                }
                className="h-11 rounded-md border border-line/30 bg-white px-3 text-xs font-medium text-ink"
              >
                <option value="all">Semua Pesan ({stats.guestbook_count})</option>
                <option value="featured">Ditampilkan Anonim ({stats.guestbook_featured_count})</option>
                <option value="hidden">Hanya di Panitia</option>
              </select>
            </div>
          </div>

          <p className="text-xs text-ink-muted">
            Semua masukan tersimpan anonim untuk panitia. Klik <strong>Tampilkan (Anonim)</strong> pada pesan yang bagus agar muncul di halaman publik <code>/kesan-pesan</code>.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-3 pr-3">Waktu</th>
                  <th className="py-3 pr-3">Rating</th>
                  <th className="py-3 pr-3">Kesan &amp; Pesan</th>
                  <th className="py-3 text-right">Tampilkan ke Publik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/20">
                {guestbookItems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-ink-muted">
                      Belum ada kesan &amp; pesan masuk yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  guestbookItems.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-3 pr-3 text-xs text-ink-muted whitespace-nowrap">
                        {formatTime(row.created_at)}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 font-semibold text-ink">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          {row.rating}/5
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-xs sm:text-sm text-ink max-w-md leading-relaxed">
                        {row.message}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={togglingGuestbookId === row.id}
                            onClick={() => handleToggleGuestbook(row.id, !row.is_featured)}
                            className={cn(
                              "px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors",
                              row.is_featured
                                ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                                : "bg-cream border-line/40 text-ink hover:bg-ink hover:text-white"
                            )}
                          >
                            {row.is_featured ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Tampil (Anonim)</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Tampilkan (Anonim)</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            aria-label="Hapus kesan dan pesan ini"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "guestbook",
                                keyValue: String(row.id),
                                label:
                                  row.message.length > 70
                                    ? `"${row.message.slice(0, 70)}…"`
                                    : `"${row.message}"`,
                              })
                            }
                            className="p-1.5 rounded-md border border-line/30 bg-white text-ink-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Tab 2: Booth & 30 QR */}
      {tab === "booth" ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12 print:hidden">
            {/* Rekap Kunjungan 30 Booth */}
            <div className="lg:col-span-5 rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
              <div>
                <h3 className="font-display text-base font-semibold text-ink flex items-center gap-2">
                  <Stamp className="h-4 w-4" />
                  <span>Ranking Kunjungan 30 Booth</span>
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Jumlah scan unik peserta per stand kampus (1 peserta = max 1x per booth).
                </p>
              </div>
              <div className="max-h-[420px] overflow-y-auto overflow-x-auto border border-line/15 rounded-md">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-cream border-b border-line/20 text-ink-muted">
                    <tr>
                      <th className="py-2 px-3 font-semibold">#</th>
                      <th className="py-2 px-3 font-semibold">Booth Kampus</th>
                      <th className="py-2 px-3 font-semibold text-right">Scan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/10">
                    {booths.map((b, idx) => (
                      <tr key={b.slug} className="hover:bg-cream/35">
                        <td className="py-2 px-3 font-mono text-ink-muted">{idx + 1}</td>
                        <td className="py-2 px-3">
                          <div className="font-semibold text-ink">{b.name}</div>
                          <div className="text-[11px] text-ink-muted">{b.category}</div>
                        </td>
                        <td className="py-2 px-3 text-right font-bold text-ink">
                          {b.visits.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Progres Stempel Peserta */}
            <div className="lg:col-span-7 rounded-lg border border-line bg-white p-5 shadow-soft space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-ink">
                    Progres Stempel Peserta (Target {boothTarget} Booth)
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Filter peserta yang sudah mencapai minimal {boothTarget} booth untuk undian doorprize / suvenir.
                  </p>
                </div>
                <div className="inline-flex rounded-md border border-line/30 bg-cream/50 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setOnlyCompletedBooths(false)}
                    className={cn(
                      "px-2.5 py-1 rounded font-semibold",
                      !onlyCompletedBooths ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                    )}
                  >
                    Semua
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyCompletedBooths(true)}
                    className={cn(
                      "px-2.5 py-1 rounded font-semibold",
                      onlyCompletedBooths ? "bg-ink text-white" : "text-ink-muted hover:text-ink"
                    )}
                  >
                    Capai {boothTarget}+ Booth
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search className="h-4 w-4 text-ink-muted absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama peserta, kode BUF11-..., atau asal sekolah…"
                  className="h-10 w-full rounded-md border border-line/30 bg-cream/30 pl-10 pr-4 text-xs sm:text-sm text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="max-h-[365px] overflow-y-auto overflow-x-auto border border-line/15 rounded-md">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-cream border-b border-line/20 text-ink-muted">
                    <tr>
                      <th className="py-2 px-3 font-semibold">Kode / Peserta</th>
                      <th className="py-2 px-3 font-semibold">Asal</th>
                      <th className="py-2 px-3 font-semibold">Stempel</th>
                      <th className="py-2 px-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/10">
                    {boothParticipants.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-ink-muted">
                          Belum ada data progres booth sesuai filter.
                        </td>
                      </tr>
                    ) : (
                      boothParticipants.map((p) => (
                        <tr key={p.pass_code} className="hover:bg-cream/35">
                          <td className="py-2 px-3">
                            <div className="font-semibold text-ink">{p.full_name}</div>
                            <div className="font-mono text-[11px] text-ink-muted">{p.pass_code}</div>
                          </td>
                          <td className="py-2 px-3 text-ink-muted">{p.origin}</td>
                          <td className="py-2 px-3 font-bold text-ink">
                            {p.booth_count} / {boothTarget}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={cn(
                                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold",
                                p.completed
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-cream text-ink-muted border border-line/20"
                              )}
                            >
                              {p.completed ? "Memenuhi Syarat" : "Proses"}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* 30 Akses Portal Kepala Booth (PIN Unik + Live QR 1-Menit) */}
          <div className="rounded-lg border border-line bg-white p-6 sm:p-8 shadow-soft space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  <span>30 PIN Akses Portal Kepala Booth (Live QR Berubah Tiap 1 Menit)</span>
                </h3>
                <p className="text-sm text-ink-muted mt-1">
                  QR booth tidak lagi dicetak statis agar tidak bisa difoto/titip-scan. Bagikan PIN unik masing-masing kampus di bawah ini ke kepala/penjaga booth untuk login di{" "}
                  <a href="/booth" className="font-semibold text-ink underline">
                    {site.url}/booth
                  </a>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[44px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Daftar PIN Booth</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3">
              {booths.map((b) => {
                const pinValue = b.boothPin || "";
                const waInvite = `Halo Kak PIC Booth ${b.name}! Berikut akses Portal Kepala Booth BUF #11 (${site.dates}):\n\nLink: ${b.portalUrl || `${site.url}/booth`}\nPIN Khusus ${b.monogram}: ${pinValue}\n\nDi halaman tersebut tampil Live QR yang berubah otomatis setiap 1 menit serta jumlah pengunjung booth secara langsung. Terima kasih!`;
                return (
                  <div
                    key={b.slug}
                    className="rounded-lg border border-line/60 bg-cream/35 p-4 flex flex-col justify-between gap-3 break-inside-avoid"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                          {b.category}
                        </span>
                        <span className="text-[11px] font-bold text-ink">
                          {b.visits} scan
                        </span>
                      </div>
                      <h4 className="mt-1 font-display text-base font-bold text-ink leading-snug">
                        {b.name}
                      </h4>
                    </div>

                    <div className="rounded-md border border-line/25 bg-white px-3 py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-semibold uppercase text-ink-muted">
                          PIN Kepala Booth
                        </div>
                        <div className="font-mono text-sm font-bold text-ink tracking-wider">
                          {pinValue || "–"}
                        </div>
                      </div>
                      {pinValue ? (
                        <button
                          type="button"
                          onClick={() => copyUrl(pinValue)}
                          className="print:hidden px-2.5 py-1.5 rounded border border-line/30 bg-cream text-[11px] font-semibold text-ink inline-flex items-center gap-1 hover:bg-white"
                        >
                          {copiedLink === pinValue ? (
                            <>
                              <Check className="h-3 w-3" />
                              <span>Disalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Salin PIN</span>
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      onClick={() => copyUrl(waInvite)}
                      className="print:hidden w-full min-h-[36px] rounded-md border border-line/40 bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center justify-center gap-1.5"
                    >
                      {copiedLink === waInvite ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Pesan Undangan WA Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Salin Teks WA untuk PIC Booth</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {/* Tab 4: Poster QR Publikasi */}
      {tab === "qr" ? (
        <div className="space-y-6">
          {/* Akses Proyektor PJ Kelas */}
          <div className="rounded-lg border border-line bg-white p-6 shadow-soft print:hidden">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Anti-Tipsen 1 Menit · Terpisah dari PIN Panitia
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                  Akses Proyektor Presensi PJ Kelas (/proyektor)
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted mt-1 max-w-2xl">
                  Bagikan PIN khusus PJ Kelas di bawah ini agar penanggung jawab tiap kelas bisa menampilkan QR Presensi dinamis 1-menit di proyektor kelas tanpa mengakses dashboard admin panitia.
                </p>
              </div>
              <Link
                href="/proyektor"
                className="min-h-[42px] px-4 py-2 rounded-md bg-ink hover:bg-ink-soft text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <span>Buka Layar Proyektor →</span>
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md border border-line/30 bg-cream/40 p-4">
              <div className="flex-1 min-w-[200px]">
                <div className="text-[11px] font-semibold uppercase text-ink-muted">
                  PIN Khusus PJ Kelas
                </div>
                <div className="font-mono text-lg font-bold text-ink tracking-wider">
                  {projectorPin || "–"}
                </div>
              </div>
              {projectorPin ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyUrl(projectorPin)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-line/40 bg-white hover:bg-cream text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                  >
                    {copiedLink === projectorPin ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>PIN Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin PIN PJ Kelas</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyUrl(
                        `Halo Kak PJ Kelas BUF #11! Ini akses Proyektor Presensi Anti-Tipsen:\n\nLink: ${projectorUrl}\nPIN PJ Kelas: ${projectorPin}\n\nPilih sesi Hari 1 / Hari 2 + nama kelas, lalu tampilkan layar penuh ke proyektor kelas agar teman-teman scan presensi.`
                      )
                    }
                    className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-line bg-cream hover:bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5"
                  >
                    {copiedLink?.includes(projectorUrl) ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Teks WA PJ Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin Teks WA PJ Kelas</span>
                      </>
                    )}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-lg border border-line bg-white p-6 sm:p-8 shadow-soft space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div>
              <h3 className="font-display text-lg font-semibold text-ink flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                <span>Poster QR Sosialisasi Web BUF #11</span>
              </h3>
              <p className="text-sm text-ink-muted mt-1">
                Cetak dan pasang QR ini di gerbang masuk, meja registrasi, photobooth, dan grup kelas agar seluruh panitia &amp; pendatang tahu dan memakai web BUF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Printer className="h-4 w-4" />
              <span>Cetak Poster QR</span>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Scan Presensi & Bukti Hadir BUF #11",
                subtitle: "Untuk Siswa Internal, Tamu Eksternal Hari ke-2, & Perwakilan Kampus",
                url: `${site.url}/presensi`,
              },
              {
                title: "Kesan & Pesan Pengunjung (Anonim)",
                subtitle: "Untuk Siswa, Tamu, & Alumni Memberi Masukan Evaluasi Acara",
                url: `${site.url}/kesan-pesan`,
              },
              {
                title: "Direktori 30 Kampus & Unduh Proposal",
                subtitle: "Untuk Calon Sponsor, Mitra, & Pengunjung Acara",
                url: `${site.url}/sponsors#unduh-proposal`,
              },
            ].map((card) => (
              <div
                key={card.url}
                className="rounded-lg border-2 border-line bg-cream/40 p-6 flex flex-col items-center text-center"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  {site.fullName} · {site.dates}
                </span>
                <h4 className="mt-2 font-display text-xl font-bold text-ink">{card.title}</h4>
                <p className="mt-1 text-xs text-ink-muted max-w-xs">{card.subtitle}</p>
                <div className="my-5 bg-white p-3 rounded-lg border border-line/30 shadow-soft">
                  <LocalQrCode value={card.url} alt={`QR ${card.title}`} size={200} />
                </div>
                <div className="text-xs font-mono font-semibold text-ink break-all">{card.url}</div>
                <button
                  type="button"
                  onClick={() => copyUrl(card.url)}
                  className="mt-3 print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  {copiedLink === card.url ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Tautan tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin tautan untuk WA/IG</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
          </div>
        </div>
      ) : null}

      {/* Pop-up Konfirmasi Hapus Data */}
      {deleteTarget ? (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/55 backdrop-blur-sm p-4"
          role="presentation"
          onClick={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-line bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-600 border border-red-200">
              <Trash2 className="h-5 w-5" aria-hidden />
            </div>
            <h3
              id="delete-modal-title"
              className="mt-4 text-center font-display text-lg font-semibold text-ink"
            >
              Yakin hapus data ini?
            </h3>
            <p className="mt-2 text-center text-sm font-medium text-ink break-words">
              {deleteTarget.label}
            </p>
            <p className="mt-1.5 text-center text-xs text-ink-muted">
              Data yang sudah dihapus dari database tidak bisa dikembalikan.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] flex-1 rounded-md border border-line/40 bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-white disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="min-h-[44px] flex-1 rounded-md bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Menghapus…" : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
