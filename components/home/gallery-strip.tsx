"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { gallery } from "@/data/gallery";

const ease = [0.22, 1, 0.36, 1] as const;

export function GalleryStrip() {
  const reduced = useReducedMotion();

  return (
    <section className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="eyebrow mb-3">Galeri & arsip</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink">
              Dokumentasi BUF
            </h2>
            <p className="mt-2 text-sm text-ink-muted">Foto menyusul setelah acara.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/gallery"
              className="min-h-[44px] px-4 py-2 rounded-md bg-white hover:bg-cream border border-line text-ink font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Buka galeri</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/archive"
              className="min-h-[44px] px-4 py-2 rounded-md bg-cream hover:bg-white text-ink font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Arsip BUF #1–#10</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gallery.slice(0, 6).map((item, idx) => (
            <motion.div
              key={item.title}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-20px" }}
              transition={{ duration: 0.45, delay: idx * 0.05, ease }}
            >
              <Link
                href="/gallery"
                className="group block rounded-xl border border-line/20 hover:border-line bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-soft min-h-[160px] flex flex-col justify-between"
              >
                <span className="w-fit px-3 py-1 rounded-full bg-cream text-ink text-[11px] font-semibold">
                  {item.category}
                </span>
                <h3 className="font-display font-semibold text-lg text-ink group-hover:text-ink-soft leading-snug pt-4">
                  {item.title}
                </h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
