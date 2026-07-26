import { GraduationCap, Globe2, Compass, Users } from "lucide-react";
import { Reveal } from "@/components/common/reveal";

const features = [
  {
    icon: Compass,
    title: "Career Mentorship",
    desc: "Expert guidance to help you navigate complex career paths.",
  },
  {
    icon: Globe2,
    title: "Global Networking",
    desc: "Connect directly with admissions officers from five continents.",
  },
  {
    icon: GraduationCap,
    title: "Scholarship Access",
    desc: "Full and partial funding from world-class partner institutions.",
  },
  {
    icon: Users,
    title: "Peer Community",
    desc: "Join a global cohort of ambitious, like-minded students.",
  },
];

export function Empower() {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-br from-iris-600 via-violet-500 to-violet-600 shadow-float">
                <div className="grain absolute inset-0 opacity-10" />
                <div className="absolute inset-0 grid place-items-center p-8">
                  <div className="w-full max-w-xs rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-white/70" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
                      <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
                    </div>
                    <div className="mt-4 space-y-2.5">
                      <div className="h-2.5 w-3/4 rounded-full bg-white/60" />
                      <div className="h-2.5 w-full rounded-full bg-white/30" />
                      <div className="h-2.5 w-5/6 rounded-full bg-white/30" />
                    </div>
                    <div className="mt-5 flex gap-2">
                      <div className="h-9 flex-1 rounded-full bg-white" />
                      <div className="h-9 w-9 rounded-full bg-white/30" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 -right-3 hidden rounded-2xl border border-line bg-white px-5 py-4 shadow-card sm:block">
                <p className="font-display text-2xl font-semibold text-ink">98%</p>
                <p className="text-[11px] uppercase tracking-wide text-ink-muted">
                  Placement rate
                </p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl md:text-[2.75rem]">
                Empowering the <span className="text-gradient">Next Generation</span>
              </h2>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted sm:text-base">
                BUF 2026 isn&apos;t just an education fair; it&apos;s a
                transformative experience designed to bridge the gap between
                academic potential and global opportunities. We curate a select
                group of world-class institutions to ensure every interaction is
                meaningful, professional and high-impact.
              </p>
            </Reveal>

            <div className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {features.map((f, i) => (
                <Reveal key={f.title} delay={0.1 + i * 0.06}>
                  <div className="flex gap-4">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-iris-100 bg-iris-50 text-iris-600">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">
                        {f.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                        {f.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
