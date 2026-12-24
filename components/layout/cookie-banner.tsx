"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "buf11_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  function saveConsent(accepted: boolean) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics: accepted,
          functional: accepted,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Preferensi cookie"
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-40 bg-white/95 backdrop-blur-md border border-line rounded-lg px-4 py-3 shadow-soft flex items-center justify-between gap-3"
    >
      <p className="text-xs text-ink-muted leading-snug">
        Preferensi situs disimpan di perangkat.{" "}
        <Link href="/privasi" className="font-semibold underline text-ink">
          Privasi
        </Link>
      </p>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => saveConsent(false)}
          className="min-h-[36px] px-2.5 py-1.5 rounded-md bg-cream text-ink font-semibold text-xs hover:bg-mist transition-colors"
        >
          Tolak
        </button>
        <button
          type="button"
          onClick={() => saveConsent(true)}
          className="min-h-[36px] px-3 py-1.5 rounded-md bg-ink text-white font-semibold text-xs hover:bg-ink-soft transition-colors"
        >
          Oke
        </button>
      </div>
    </aside>
  );
}
