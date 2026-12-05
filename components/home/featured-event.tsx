"use client";

import Link from "next/link";
import { Reveal } from "@/components/common/reveal";
import { site } from "@/lib/site";

export function FeaturedEvent() {
  return (
    <section className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <Reveal className="lg:col-span-7 rounded-2xl glass-surface p-8 sm:p-10">
            <p className="eyebrow mb-4">Acara unggulan</p>
            <h2 className="display-section mb-2">{site.fullName}</h2>
            <p className="text-base text-ink-muted">
              {site.theme} — {site.themeSubtitle}
            </p>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-10 pt-8 border-t border-line">
              <div>
                <dt className="text-xs font-medium text-ink-faint uppercase tracking-wider mb-1">Tanggal</dt>
                <dd className="text-sm font-semibold text-ink">{site.dates}</dd>
                <dd className="text-xs text-ink-muted mt-0.5">{site.startTime}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-faint uppercase tracking-wider mb-1">Lokasi</dt>
                <dd className="text-sm font-semibold text-ink">{site.location}</dd>
                <dd className="text-xs text-ink-muted mt-0.5">Bambanglipuro, Bantul</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-ink-faint uppercase tracking-wider mb-1">Peserta</dt>
                <dd className="text-sm font-semibold text-ink">Siswa kelas X–XII</dd>
                <dd className="text-xs text-ink-muted mt-0.5">Hari kedua terbuka umum</dd>
              </div>
            </dl>
          </Reveal>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <Reveal
              delay={0.08}
              className="flex-1 rounded-2xl bg-ink text-white p-8 flex flex-col justify-between min-h-[200px]"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-white/60 mb-3">Highlight</p>
                <p className="font-display text-2xl font-semibold leading-tight">
                  30 stand kampus · talkshow berprestasi · photobooth
                </p>
              </div>
              <ul className="flex flex-wrap gap-2 mt-6">
                {["Pameran", "Talkshow", "Guest star", "Photobooth"].map((tag) => (
                  <li
                    key={tag}
                    className="px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-white/90"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={0.14} className="flex flex-col sm:flex-row gap-3">
              <Link href="/acara#jadwal" className="btn-primary flex-1">
                Lihat jadwal
              </Link>
              <Link href="/#tentang" className="btn-secondary flex-1">
                Tentang BUF
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
