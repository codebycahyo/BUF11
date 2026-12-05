import type { Metadata } from "next";
import Link from "next/link";
import { archive } from "@/data/archive";
import { gallery } from "@/data/gallery";
import { PageHero } from "@/components/common/page-hero";
import { BufPenMark } from "@/components/common/buf-graphics";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Arsip BUF #1–#10",
  description: `Rekam jejak perjalanan edisi sebelumnya ${site.fullName} di ${site.location}.`,
};

export default function ArchivePage() {
  return (
    <>
      <PageHero
        align="center"
        eyebrow="Arsip Perjalanan"
        title="Jejak Langkah Menuju BUF #11"
        description={`Menelusuri perjalanan Bamsayota University Fair dari edisi awal hingga menuju penyelenggaraan ke-11 di ${site.location}.`}
      />

      {/* Timeline */}
      <section className="py-16 sm:py-20 bg-cream border-b border-line">
        <div className="container-x">
          <div className="relative mx-auto max-w-4xl">
            <div
              aria-hidden
              className="absolute left-4 top-0 h-full w-0.5 bg-line md:left-1/2 md:-translate-x-1/2"
            />
            <div className="space-y-10 md:space-y-14">
              {archive.map((item, i) => {
                const flip = i % 2 === 1;
                return (
                  <div
                    key={item.year}
                    className="relative grid gap-6 md:grid-cols-2 md:items-center md:gap-12"
                  >
                    <span
                      aria-hidden
                      className="absolute left-4 top-5 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-cream border border-line md:left-1/2"
                    />
                    <div className={`ml-10 md:ml-0 ${flip ? "md:order-2" : ""}`}>
                      <span className="inline-block px-3 py-1 rounded-full bg-cream text-ink  font-mono text-xs font-semibold mb-3">
                        {item.year}
                      </span>
                      <h2 className="font-display text-2xl font-semibold text-ink mb-2">
                        {item.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    </div>

                    <div className={`ml-10 md:ml-0 ${flip ? "md:order-1" : ""}`}>
                      <div className="rounded-lg  bg-white p-6 shadow-soft flex items-center justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold uppercase text-ink-muted block mb-1">
                            Dokumentasi Arsip
                          </span>
                          <span className="font-display font-semibold text-base text-ink">
                            {item.year} · {site.location}
                          </span>
                        </div>
                        <BufPenMark className="w-11 h-11 shrink-0" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Moments Preview */}
      <section className="py-16 bg-white">
        <div className="container-x">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="eyebrow mb-3">Arsip Visual</span>
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink">
                Sorotan Momen BUF
              </h2>
            </div>
            <Link
              href="/gallery"
              className="min-h-[44px] inline-flex items-center font-semibold text-sm text-ink-muted hover:underline"
            >
              Lihat halaman Gallery →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {gallery.slice(0, 4).map((g) => (
              <Link
                key={g.title}
                href="/gallery"
                className="rounded-md border border-line/20 bg-cream/55 hover:bg-cream p-5 transition-colors flex flex-col justify-between min-h-[150px]"
              >
                <span className="inline-block w-fit px-2.5 py-1 rounded-full bg-cream text-ink  text-[11px] font-semibold">
                  {g.category}
                </span>
                <span className="font-display font-semibold text-base text-ink mt-4">
                  {g.title}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
