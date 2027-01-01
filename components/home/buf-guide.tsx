"use client";

import Link from "next/link";
import { Reveal } from "@/components/common/reveal";
import { StaggerItem, StaggerReveal } from "@/components/common/stagger-reveal";

const steps = [
  {
    step: "1",
    title: "Cek jadwal & rangkaian",
    desc: "Jadwal Hari 1 & 2 di satu halaman.",
    href: "/acara#jadwal",
    cta: "Lihat jadwal",
  },
  {
    step: "2",
    title: "Pilih kampus yang ingin dikunjungi",
    desc: "30 kampus — filter atau cari nama.",
    href: "/directory",
    cta: "Jelajahi kampus",
  },
  {
    step: "3",
    title: "Konfirmasi kehadiran",
    desc: "Form singkat, lanjut lewat WhatsApp.",
    href: "/register",
    cta: "Konfirmasi sekarang",
  },
];

export function BufGuide() {
  return (
    <section
      aria-labelledby="buf-guide-heading"
      id="panduan"
      className="relative scroll-mt-24 py-16 sm:py-20 bg-ink text-white border-b border-line overflow-hidden"
    >
      <div className="guide-ambient" aria-hidden />
      <div className="container-x relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-5 lg:pb-2">
            <Reveal direction="left">
              <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-[0.14em] mb-5">
                Panduan pengunjung
              </span>
              <h2 id="buf-guide-heading" className="display-section text-white max-w-[16ch]">
                Tiga langkah sebelum datang
              </h2>
              <p className="mt-4 text-sm text-white/75 max-w-sm">
                Jadwal → directory → WhatsApp. Ikuti urutan di sebelah kanan.
              </p>
            </Reveal>
          </div>

          <StaggerReveal className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-4">
            {steps.map((item, idx) => (
              <StaggerItem key={item.step}>
                <div
                  className={`group glass-panel-dark transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[220px] rounded-2xl p-6 ${
                    idx === 1 ? "md:translate-y-6" : ""
                  }`}
                >
                  <div>
                    <span className="text-xs font-semibold text-white/60">Langkah {item.step}</span>
                    <h3 className="font-display font-semibold text-lg mt-3 mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-white/75 leading-relaxed">{item.desc}</p>
                  </div>
                  <Link
                    href={item.href}
                    className="mt-6 min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white/95 text-ink font-semibold text-xs shadow-soft transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-white"
                  >
                    {item.cta} →
                  </Link>
                </div>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </div>
      </div>
    </section>
  );
}
