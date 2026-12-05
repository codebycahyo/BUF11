"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { bufNumbers } from "@/lib/site";

function AnimatedNum({ value }: { value: number }) {
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplay(value);
      return;
    }
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !doneRef.current) {
          doneRef.current = true;
          const duration = 650;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            setDisplay(Math.max(1, Math.round(p * value)));
            if (p < 1) requestAnimationFrame(tick);
            else setDisplay(value);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [value, prefersReducedMotion]);

  return <span ref={ref}>{display}</span>;
}

export function BufNumbers() {
  return (
    <section aria-label="Angka BUF #11" className="py-16 sm:py-20 bg-white border-b border-line">
      <div className="container-x">
        <div className="max-w-prose mb-10">
          <p className="eyebrow mb-3">Dampak acara</p>
          <h2 className="section-title text-3xl sm:text-4xl">BUF dalam angka</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {bufNumbers.map((item) => (
            <div key={item.label} className="buf-card">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-ink tabular-nums leading-none mb-2">
                <AnimatedNum value={item.value} />
              </p>
              <p className="font-medium text-sm text-ink mb-1">{item.label}</p>
              <p className="text-xs text-ink-muted leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
