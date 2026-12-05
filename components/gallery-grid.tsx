"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { gallery, galleryFilters } from "@/data/gallery";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

export function GalleryGrid() {
  const [active, setActive] = useState("Semua Momen");
  const reduced = useReducedMotion();

  const filtered =
    active === "Semua Momen" ? gallery : gallery.filter((g) => g.category === active);

  return (
    <div>
      <div
        className="mb-8 rounded-xl border border-line bg-cream/60 p-4 sm:p-5"
        role="status"
      >
        <p className="text-sm text-ink">
          Foto dokumentasi diunggah setelah acara. Di bawah: kategori yang akan tampil.
        </p>
        <Link
          href="/kontak"
          className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-ink underline-offset-2 hover:underline focus-ring rounded"
        >
          Hubungi panitia
        </Link>
      </div>

      <div
        className="mb-6 flex gap-2 overflow-x-auto pb-1 snap-x snap-mandatory sm:flex-wrap sm:overflow-visible"
        role="group"
        aria-label="Filter dokumentasi"
      >
        {galleryFilters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActive(f)}
            aria-pressed={active === f}
            className={cn(
              "shrink-0 snap-start min-h-[44px] rounded-md border-2 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-ring",
              active === f
                ? "border-line bg-ink text-white"
                : "border-line bg-white text-ink hover:border-ink/35"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-line bg-white p-10 text-center">
          <p className="font-semibold text-ink">Belum ada momen di kategori ini</p>
          <button
            type="button"
            onClick={() => setActive("Semua Momen")}
            className="mt-4 min-h-[44px] rounded-md bg-ink px-5 py-2.5 text-xs font-semibold text-white focus-ring"
          >
            Tampilkan semua kategori
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={reduced ? false : { opacity: 0, y: 14 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-24px" }}
              transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24), ease }}
              className="flex min-h-[200px] flex-col justify-between rounded-xl border border-line bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft"
            >
              <span className="w-fit rounded-full bg-cream px-3 py-1 text-xs font-semibold text-ink">
                {item.category}
              </span>
              <a href="#" className="block pt-6" onClick={(e) => e.preventDefault()}>
                <h2 className="font-display text-xl font-semibold leading-snug text-ink">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-ink-muted">Segera diunggah.</p>
              </a>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
