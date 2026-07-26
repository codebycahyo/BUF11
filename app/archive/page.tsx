import type { Metadata } from "next";
import { archive } from "@/data/archive";
import { gallery } from "@/data/gallery";
import { Reveal } from "@/components/common/reveal";
import { PageHero } from "@/components/common/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { CtaBand } from "@/components/home/cta-band";

export const metadata: Metadata = {
  title: "Archive — A Decade of Excellence",
  description:
    "Explore the evolution of the Bamsayota University Fair through the years, from its humble beginnings to the premier educational event in the region.",
};

export default function ArchivePage() {
  return (
    <>
      <PageHero
        align="center"
        eyebrow="BUF Legacy"
        title={<>A decade of academic excellence.</>}
        description="Explore the evolution of Bamsayota University Fair through the years, from its humble beginnings to the premier educational event in the region."
      />

      {/* Timeline */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="relative mx-auto max-w-5xl">
            <div
              aria-hidden
              className="absolute left-4 top-0 h-full w-px bg-line md:left-1/2 md:-translate-x-1/2"
            />
            <div className="space-y-14 md:space-y-24">
              {archive.map((item, i) => {
                const flip = i % 2 === 1;
                return (
                  <div
                    key={item.year}
                    className="relative grid gap-6 md:grid-cols-2 md:items-center md:gap-14"
                  >
                    <span
                      aria-hidden
                      className="absolute left-4 top-3 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-iris-600 ring-4 ring-white md:left-1/2"
                    />
                    <Reveal
                      direction={flip ? "left" : "right"}
                      className={`ml-10 md:ml-0 ${flip ? "md:order-2" : ""}`}
                    >
                      <div className="relative">
                        <span className="pointer-events-none absolute -top-10 left-0 font-display text-7xl font-semibold text-iris-100 sm:text-8xl">
                          {item.year}
                        </span>
                        <h2 className="relative font-display text-2xl font-semibold text-ink sm:text-3xl">
                          {item.title}
                        </h2>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                          {item.description}
                        </p>
                        <div className="mt-6 flex gap-3">
                          {item.metrics.map((m) => (
                            <div
                              key={m.label}
                              className="rounded-xl border border-line bg-mist px-4 py-3"
                            >
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
                                {m.label}
                              </p>
                              <p className="mt-0.5 font-display text-lg font-semibold text-ink">
                                {m.value}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Reveal>

                    <Reveal
                      direction={flip ? "right" : "left"}
                      className={`ml-10 md:ml-0 ${flip ? "md:order-1" : ""}`}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] shadow-card">
                        <div
                          className="absolute inset-0 transition-transform duration-700 hover:scale-105"
                          style={{ background: item.gradient }}
                        />
                        <div className="grain absolute inset-0 opacity-[0.1]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                      </div>
                    </Reveal>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Moments in History */}
      <section className="bg-mist py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            title="Moments in History"
            description="A curated selection of captured memories."
          />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery.slice(0, 4).map((g, i) => (
              <Reveal key={g.title} delay={i * 0.06}>
                <div className="relative aspect-square overflow-hidden rounded-2xl shadow-soft">
                  <div
                    className="absolute inset-0 transition-transform duration-700 hover:scale-110"
                    style={{ background: g.gradient }}
                  />
                  <div className="grain absolute inset-0 opacity-[0.1]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Ready for the 2026 chapter?"
        description="Join thousands of students and educators as we write the next page of academic history together."
        primary={{ label: "Register for BUF 2026", href: "/register" }}
        secondary={{ label: "Download 2025 Report", href: "/sponsors" }}
      />
    </>
  );
}
