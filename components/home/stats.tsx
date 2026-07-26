import { stats } from "@/lib/site";
import { Reveal } from "@/components/common/reveal";
import { AnimatedCounter } from "@/components/common/animated-counter";

export function Stats() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <div className="rounded-[1.75rem] border border-line bg-mist/70 p-3 sm:p-4">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <div className="group relative overflow-hidden rounded-2xl border border-line bg-white p-6 text-center shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card sm:p-8">
                  <div className="font-display text-4xl font-semibold tracking-tight text-gradient sm:text-5xl">
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {s.label}
                  </div>
                  <div className="pointer-events-none absolute inset-x-6 -bottom-px h-px scale-x-0 bg-brand-gradient transition-transform duration-500 group-hover:scale-x-100" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
