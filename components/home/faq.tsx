"use client";

import { useState } from "react";
import { faqs } from "@/data/faq";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="max-w-3xl mx-auto">
          <div className="mb-12">
            <p className="eyebrow mb-3">Pertanyaan umum</p>
            <h2 className="section-title text-3xl sm:text-4xl">Sebelum Anda datang</h2>
            <p className="section-lead mt-3">
              Jadwal, peserta, 30 kampus, dan kerja sama sponsor BUF #11 — jawaban singkat di bawah.
            </p>
          </div>

          <FaqList open={open} setOpen={setOpen} />
        </div>
      </div>
    </section>
  );
}

function FaqList({
  open,
  setOpen,
}: {
  open: number | null;
  setOpen: (v: number | null) => void;
}) {
  return (
    <div className="divide-y divide-line border border-line rounded-lg bg-white overflow-hidden">
      {faqs.map((item, i) => {
        const isOpen = open === i;
        const panelId = `faq-panel-${i}`;
        return (
          <div key={item.num}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              id={`faq-trigger-${i}`}
              className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-cream/80 transition-colors focus-ring"
            >
              <span className="font-medium text-base sm:text-lg text-ink pr-4">{item.q}</span>
              <span className="text-ink-faint text-lg shrink-0" aria-hidden>
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={`faq-trigger-${i}`}
                className="px-5 pb-5 -mt-1 text-sm sm:text-base text-ink-muted leading-relaxed"
              >
                <p>{item.a}</p>
                {item.note && (
                  <p className="mt-3 text-xs text-ink-faint border-t border-line pt-3">
                    Catatan: {item.note}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
