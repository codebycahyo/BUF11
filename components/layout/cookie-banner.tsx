"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "buf11_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [functional, setFunctional] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  function saveConsent(prefs: { essential: boolean; analytics: boolean; functional: boolean }) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prefs, updatedAt: new Date().toISOString() }));
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Preferensi cookie"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 bg-white border border-line rounded-md p-5 shadow-soft"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <h2 className="font-display font-semibold text-ink text-base">
          Preferensi Privasi &amp; Cookie
        </h2>
        <button
          type="button"
          onClick={() => setShowPrefs((v) => !v)}
          className="text-xs font-semibold text-ink-muted underline shrink-0"
        >
          {showPrefs ? "Tutup detail" : "Atur pilihan"}
        </button>
      </div>

      <p className="text-xs text-ink-muted mb-3">
        Kami simpan preferensi di perangkat Anda.{" "}
        <Link href="/privasi" className="font-semibold underline text-ink">
          Privasi
        </Link>
        .
      </p>

      {showPrefs && (
        <div className="space-y-2 mb-4 p-3 rounded-md bg-cream  text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink">Penting (Selalu aktif)</span>
            <span className="px-2 py-0.5 rounded bg-ink text-white font-semibold text-[10px]">Aktif</span>
          </div>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-semibold text-ink">Analitik kunjungan</span>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="w-4 h-4 accent-royal"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="font-semibold text-ink">Fungsional (Peta &amp; Preferensi)</span>
            <input
              type="checkbox"
              checked={functional}
              onChange={(e) => setFunctional(e.target.checked)}
              className="w-4 h-4 accent-royal"
            />
          </label>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => saveConsent({ essential: true, analytics: true, functional: true })}
          className="min-h-[44px] flex-1 px-3 py-2 rounded-md bg-ink text-white font-semibold text-xs hover:bg-ink transition-colors"
        >
          Terima semua
        </button>
        <button
          type="button"
          onClick={() => saveConsent({ essential: true, analytics: false, functional: false })}
          className="min-h-[44px] flex-1 px-3 py-2 rounded-md bg-cream text-ink  font-semibold text-xs hover:bg-cream transition-colors"
        >
          Tolak semua
        </button>
        {showPrefs && (
          <button
            type="button"
            onClick={() => saveConsent({ essential: true, analytics, functional })}
            className="min-h-[44px] w-full px-3 py-2 rounded-md bg-cream text-ink  font-semibold text-xs hover:bg-mist transition-colors"
          >
            Simpan pilihan
          </button>
        )}
      </div>
    </aside>
  );
}
