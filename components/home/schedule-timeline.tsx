"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { eventComponents, scheduleDays } from "@/data/schedule";

const ease = [0.22, 1, 0.36, 1] as const;

export function ScheduleTimeline() {
  const reduced = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const currentDay = scheduleDays[activeIdx];

  return (
    <div className="space-y-14">
      {/* 4 Komponen Acara */}
      <div>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="eyebrow mb-3">4 Komponen Acara</span>
          <h2 className="font-display font-semibold text-2xl sm:text-4xl text-ink">
            Apa Saja yang Ada di BUF #11?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {eventComponents.map((comp) => (
            <div
              key={comp.title}
              className="bg-white rounded-md p-5 border border-line/20 shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-2.5 py-1 rounded-lg bg-cream text-ink text-[11px] font-semibold mb-3 ">
                  {comp.tag}
                </span>
                <h3 className="font-display font-semibold text-lg text-ink mb-2">
                  {comp.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {comp.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs Hari 1 & Hari 2 */}
      <div id="jadwal" className="scroll-mt-24">
        <div className="flex flex-wrap justify-center gap-4 mb-8" role="tablist" aria-label="Pilih hari jadwal">
          {scheduleDays.map((day, idx) => {
            const isSelected = activeIdx === idx;
            return (
              <button
                key={day.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIdx(idx)}
                className={`min-h-[56px] min-w-[220px] px-6 py-3 rounded-md border-2 text-left transition-all focus-ring ${
                  isSelected
                    ? "bg-ink text-white border-line shadow-soft"
                    : "bg-white text-ink border-line hover:border-ink/35"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-lg">{day.label}</span>
                  {day.isPublic && (
                    <span className="px-2 py-0.5 rounded-full bg-cream text-ink text-[10px] font-semibold uppercase">
                      Terbuka Umum
                    </span>
                  )}
                </div>
                <span className={`block text-xs font-semibold mt-0.5 ${isSelected ? "text-white/90" : "text-ink-muted"}`}>
                  {day.date}
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentDay.id}
            className="bg-white rounded-lg p-6 sm:p-10 shadow-soft"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease }}
          >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-8 border-b border-line">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-display font-semibold text-2xl text-ink">
                  {currentDay.label}: {currentDay.title}
                </h3>
                {currentDay.isPublic && (
                  <span className="px-3 py-1 rounded-full bg-cream  text-ink text-xs font-semibold">
                    Terbuka untuk eksternal
                  </span>
                )}
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">{currentDay.description}</p>
            </div>
            <span className="text-xs font-semibold text-ink-muted bg-cream px-3.5 py-2 rounded-md  shrink-0 self-start">
              {currentDay.date}
            </span>
          </div>

          <div className="relative border-l-2 border-dashed border-line ml-3 sm:ml-4 space-y-4">
            {currentDay.items.map((item, idx) => (
              <div key={`${currentDay.id}-${idx}`} className="relative pl-7 sm:pl-9">
                <span
                  className="absolute -left-[9px] top-3.5 w-4 h-4 rounded-full bg-cream "
                  aria-hidden="true"
                />
                <div className="p-4 sm:p-5 rounded-md bg-cream/45  hover:border-line transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display font-semibold text-base sm:text-lg text-ink">
                      {item.title}
                    </h4>
                    <p className="text-sm text-ink-muted mt-0.5">{item.description}</p>
                  </div>
                  <span className="px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold tabular-nums shrink-0 self-start sm:self-center">
                    {item.time} WIB
                  </span>
                </div>
              </div>
            ))}
          </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
