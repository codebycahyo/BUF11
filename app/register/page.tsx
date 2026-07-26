import type { Metadata } from "next";
import { CalendarDays, MapPin, Ticket, Sparkles } from "lucide-react";
import { site } from "@/lib/site";
import { Reveal } from "@/components/common/reveal";
import { GradientMesh } from "@/components/common/gradient-mesh";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Register for BUF 2026",
  description:
    "Reserve your free spot at the Bamsayota University Fair 2026. Connect with 50+ global universities, unlock scholarships and shape your future.",
};

const highlights = [
  { icon: CalendarDays, label: site.dates, sub: "Three full days" },
  { icon: MapPin, label: site.location, sub: "+ Virtual campus" },
  { icon: Ticket, label: "Free admission", sub: "Students & visitors" },
];

export default function RegisterPage() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40">
      <GradientMesh className="opacity-50" />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <Reveal>
              <span className="eyebrow">
                <Sparkles className="h-3.5 w-3.5" />
                Registration Open
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight text-ink text-balance sm:text-5xl">
                Secure your seat at BUF 2026
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-muted sm:text-base">
                Join thousands of students and academic pioneers. Registration is
                free — limited seats are available for exclusive masterclasses and
                VIP admissions sessions.
              </p>
            </Reveal>

            <div className="mt-9 space-y-3">
              {highlights.map((h, i) => (
                <Reveal key={h.label} delay={0.14 + i * 0.06}>
                  <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-iris-100 bg-iris-50 text-iris-600">
                      <h.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{h.label}</p>
                      <p className="text-xs text-ink-muted">{h.sub}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal direction="left">
            <RegisterForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
