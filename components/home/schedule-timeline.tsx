import { CalendarDays } from "lucide-react";
import { schedule } from "@/data/schedule";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function ScheduleTimeline() {
  return (
    <section className="bg-mist py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading
          align="center"
          eyebrow="Plan your visit"
          title="Event Schedule"
          description="Plan your visit to make the most of our exclusive sessions and university meetings."
          className="mx-auto items-center"
        />

        <div className="relative mx-auto mt-14 max-w-3xl">
          <div
            aria-hidden
            className="absolute left-4 top-2 h-full w-px bg-line sm:left-1/2 sm:-translate-x-1/2"
          />
          <div className="space-y-8">
            {schedule.map((item, i) => {
              const left = i % 2 === 0;
              return (
                <Reveal key={item.title} delay={i * 0.05}>
                  <div
                    className="relative flex"
                  >
                    <span
                      aria-hidden
                      className="absolute left-4 top-6 z-10 grid h-3 w-3 -translate-x-1/2 place-items-center rounded-full bg-iris-600 ring-4 ring-mist sm:left-1/2"
                    />
                    <div
                      className={`ml-10 w-full rounded-2xl border border-line bg-white p-5 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card sm:ml-0 sm:w-[calc(50%-2rem)] ${
                        left ? "sm:mr-auto" : "sm:ml-auto"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-iris-50 px-2.5 py-1 text-[11px] font-semibold text-iris-700">
                          <CalendarDays className="h-3 w-3" />
                          {item.time}
                        </span>
                        <span className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-medium text-ink-muted">
                          {item.day} · {item.track}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
