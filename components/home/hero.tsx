"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
};

function getRemaining(): Countdown {
  const target = new Date(site.startDate).getTime();
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    reached: false,
  };
}

const easeOut = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const reduced = useReducedMotion();
  const [countdown, setCountdown] = useState<Countdown>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    reached: false,
  });

  useEffect(() => {
    setCountdown(getRemaining());
    const interval = setInterval(() => setCountdown(getRemaining()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fade = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: easeOut },
        };

  return (
    <section className="relative overflow-x-clip border-b border-line bg-canvas">
      <div className="hero-mesh" aria-hidden />
      <div className="hero-ambient" aria-hidden />
      <div className="container-x relative py-14 sm:py-16 lg:py-24 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <div className="lg:col-span-7 xl:col-span-7">
            <motion.p {...fade(0)} className="eyebrow mb-5">
              {site.fullName}
            </motion.p>

            <motion.h1
              {...fade(0.06)}
              className="display-hero text-balance max-w-[14ch] sm:max-w-none"
            >
              <span className="block text-ink">You&apos;re On</span>
              <span className="block text-ink/90">Your Own</span>
              <span className="block text-accent">Now!</span>
            </motion.h1>

            <motion.p {...fade(0.12)} className="mt-6 text-lg sm:text-xl font-display font-medium text-ink-soft tracking-tight">
              {site.themeSubtitle}
            </motion.p>

            <motion.p
              {...fade(0.16)}
              className="mt-5 text-sm sm:text-base text-ink-muted leading-relaxed max-w-prose"
            >
              Pusat informasi pameran perguruan tinggi di {site.location}: 30 institusi, talkshow,
              dan konsultasi jurusan untuk siswa kelas X–XII — hari kedua terbuka umum.
            </motion.p>

            <motion.div
              {...fade(0.22)}
              className="mt-10 flex flex-col sm:flex-row flex-wrap gap-3"
            >
              <Link href="/directory" className="btn-primary group">
                Jelajahi 30 kampus
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/register" className="btn-glass-light">
                Konfirmasi kehadiran
              </Link>
            </motion.div>

            {!countdown.reached ? (
              <motion.div
                {...fade(0.28)}
                className="mt-10 flex flex-wrap items-center gap-3 text-xs text-ink-muted lg:hidden"
              >
                <span className="font-medium uppercase tracking-wider text-ink-faint">Menuju acara</span>
                <span className="font-display text-base font-semibold tabular-nums text-ink">
                  {countdown.days} hari · {String(countdown.hours).padStart(2, "0")}:{" "}
                  {String(countdown.minutes).padStart(2, "0")}:{" "}
                  {String(countdown.seconds).padStart(2, "0")}
                </span>
              </motion.div>
            ) : null}
          </div>

          <motion.div
            className="lg:col-span-5 xl:col-span-5 lg:pl-4"
            {...(reduced
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.96, y: 16 },
                  animate: { opacity: 1, scale: 1, y: 0 },
                  transition: { duration: 0.75, delay: 0.15, ease: easeOut },
                })}
          >
            <HeroVisualPanel countdown={countdown} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function HeroVisualPanel({ countdown }: { countdown: Countdown }) {
  const reduced = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="relative aspect-[4/5] sm:aspect-[5/6] rounded-2xl overflow-hidden shadow-editorial ring-1 ring-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-[#1a1a2e] to-accent" />
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 42%, transparent 72%, rgba(29,78,216,0.2) 100%)",
          }}
        />
        <motion.div
          className="absolute -right-8 top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl"
          animate={reduced || countdown.reached ? undefined : { y: [0, -12, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
        <span
          className="absolute -right-2 bottom-0 font-display font-bold text-[min(28vw,11rem)] leading-none text-white/[0.07] select-none"
          aria-hidden
        >
          11
        </span>
        <Link
          href="/acara"
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 focus-ring"
        >
          Detail acara
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>

        <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8 pb-28 sm:pb-32 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
              Acara utama
            </p>
            <p className="mt-3 font-display text-2xl sm:text-3xl font-semibold leading-tight">
              {site.dates}
            </p>
            <p className="mt-2 text-sm text-white/85">
              {site.startTime} · {site.location}
            </p>
          </div>
          <ul className="space-y-3 text-sm border-t border-white/15 pt-6">
            <li className="flex justify-between gap-4">
              <span className="text-white/65">Institusi</span>
              <span className="font-semibold text-right">30 perguruan tinggi</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-white/65">Format</span>
              <span className="font-semibold text-right">Stand · talkshow · konsultasi</span>
            </li>
          </ul>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/15 bg-gradient-to-t from-black/55 via-black/35 to-transparent p-4 sm:p-5">
          {!countdown.reached ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/70">
                Menuju 19 Jan 2027
              </p>
              <div className="mt-2 flex flex-wrap gap-4 sm:gap-5">
                {[
                  { v: countdown.days, u: "Hari" },
                  { v: countdown.hours, u: "Jam" },
                  { v: countdown.minutes, u: "Menit" },
                  { v: countdown.seconds, u: "Detik" },
                ].map((c) => (
                  <div key={c.u}>
                    {c.u === "Detik" && !reduced ? (
                      <motion.span
                        key={c.v}
                        initial={{ opacity: 0.55, y: 3 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: easeOut }}
                        className="font-display text-2xl font-semibold tabular-nums leading-none text-white block"
                      >
                        {String(c.v).padStart(2, "0")}
                      </motion.span>
                    ) : (
                      <span className="font-display text-2xl font-semibold tabular-nums leading-none text-white">
                        {String(c.v).padStart(2, "0")}
                      </span>
                    )}
                    <span className="mt-0.5 block text-[10px] text-white/65">{c.u}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-white">
              BUF #11 sedang berlangsung — sampai jumpa di lapangan!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
