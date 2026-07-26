import { Users, Globe2, TrendingUp } from "lucide-react";
import { reach } from "@/data/sponsors";
import { Reveal } from "@/components/common/reveal";

const icons = [Users, Globe2, TrendingUp];

export function AudienceReach() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {reach.map((r, i) => {
        const Icon = icons[i];
        return (
          <Reveal key={r.label} delay={i * 0.08}>
            <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl border border-iris-100 bg-iris-50 text-iris-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-violet-600">
                  {r.note}
                </span>
              </div>
              <p className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink">
                {r.value}
              </p>
              <p className="mt-1 text-sm text-ink-muted">{r.label}</p>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-mist">
                <div
                  className="h-full rounded-full bg-brand-gradient"
                  style={{ width: `${r.progress}%` }}
                />
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
