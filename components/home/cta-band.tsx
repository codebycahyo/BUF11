"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import { site } from "@/lib/site";

export function CtaBand() {
  return (
    <section className="py-16 sm:py-24 bg-canvas border-t border-line">
      <div className="container-x">
        <div className="relative rounded-2xl bg-ink overflow-hidden shadow-editorial">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            aria-hidden
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 90% 20%, rgba(29,78,216,0.35) 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 10% 80%, rgba(255,255,255,0.08) 0%, transparent 50%)",
            }}
          />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 p-8 sm:p-12 lg:p-14 items-center">
            <Reveal className="lg:col-span-7 text-white">
              <span className="inline-block px-3 py-1 rounded-full glass-panel-dark text-white text-xs font-semibold uppercase tracking-wider mb-5 border-white/20">
                {site.dates}
              </span>
              <h2 className="display-section text-white text-balance">
                Siap melangkah mandiri di BUF #11?
              </h2>
              <p className="mt-4 text-base text-white/85 max-w-lg leading-relaxed">
                Temui 30 perguruan tinggi di {site.location}. Konfirmasi kehadiran atau hubungi panitia
                jika butuh info tambahan.
              </p>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-5 flex flex-col gap-3">
              <Link
                href="/register"
                className="min-h-[52px] px-6 py-3.5 rounded-lg bg-white text-ink font-semibold text-sm inline-flex items-center justify-between group hover:bg-cream transition-colors"
              >
                Konfirmasi kehadiran
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link href="/directory" className="btn-glass-dark w-full sm:w-auto">
                Directory 30 kampus
              </Link>
              <Link href="/kontak" className="btn-ghost text-white/90 hover:text-white px-2 justify-center sm:justify-start">
                Hubungi panitia
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
