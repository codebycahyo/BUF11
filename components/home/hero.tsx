"use client";

import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/common/magnetic";
import { GradientMesh } from "@/components/common/gradient-mesh";
import { OwlMascot } from "@/components/common/owl-mascot";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36">
      <GradientMesh className="opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(108,85,240,0.10),transparent_55%)]"
      />

      <div className="container-x relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          {/* Copy */}
          <div className="max-w-xl">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease }}
              className="eyebrow"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Official Bamsayota Event
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease }}
              className="mt-6 font-display text-[2.75rem] font-semibold leading-[0.98] tracking-tight text-ink text-balance sm:text-6xl lg:text-[4.25rem]"
            >
              The Future of <span className="text-gradient">Education</span> is Here.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.14, ease }}
              className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-muted sm:text-lg"
            >
              Connect with global leading institutions and redefine your academic
              journey. BUF 2026 is the premier gateway for aspiring leaders to
              discover their future.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease }}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Magnetic>
                <Button href="/directory" size="lg">
                  Explore Universities
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Button>
              </Magnetic>
              <Button href="/gallery" variant="outline" size="lg">
                <Play className="h-4 w-4" />
                Watch Teaser
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-10 flex items-center gap-4"
            >
              <div className="flex -space-x-2.5">
                {["#6C55F0", "#8B5CF6", "#22D3EE", "#C026D3"].map((c, i) => (
                  <span
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-white"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <p className="text-sm text-ink-muted">
                <span className="font-semibold text-ink">10,000+</span> students
                already registered
              </p>
            </motion.div>
          </div>

          {/* Mascot showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_50%_35%,#181826,#0A0A12)] shadow-float sm:rounded-[2.5rem]">
              {/* animated rings */}
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-[78%] w-[78%] animate-spin-slow rounded-full border border-white/[0.06]" />
              </div>
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-[56%] w-[56%] rounded-full border border-iris-500/20" />
              </div>
              <div className="absolute inset-0 grid place-items-center">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <OwlMascot className="h-40 w-40 sm:h-48 sm:w-48" />
                </motion.div>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-md">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-iris-300">
                  Meet B.E.A.M
                </p>
                <p className="text-xs text-white/70">Your AI companion</p>
              </div>
            </div>

            {/* floating stat chip */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="absolute -left-3 top-8 hidden rounded-2xl border border-line bg-white/90 px-4 py-3 shadow-card backdrop-blur-md sm:block"
            >
              <p className="font-display text-xl font-semibold text-ink">15</p>
              <p className="text-[11px] uppercase tracking-wide text-ink-muted">
                Countries
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
