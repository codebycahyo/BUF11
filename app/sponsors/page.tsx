import type { Metadata } from "next";
import {
  ArrowRight,
  Download,
  FileText,
  Mail,
  Phone,
  Package,
  Handshake,
} from "lucide-react";
import { site } from "@/lib/site";
import { industryLeaders } from "@/data/sponsors";
import { Reveal } from "@/components/common/reveal";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/common/magnetic";
import { GradientMesh } from "@/components/common/gradient-mesh";
import { Marquee } from "@/components/common/marquee";
import { SectionHeading } from "@/components/ui/section-heading";
import { AudienceReach } from "@/components/sponsors/reach";
import { StrategicTiers } from "@/components/sponsors/tiers";

export const metadata: Metadata = {
  title: "Sponsors — Elevate Your Brand",
  description:
    "Connect with the next generation of global leaders, innovators and academic pioneers. BUF 2026 offers unparalleled corporate exposure and talent acquisition opportunities.",
};

const files = [
  { icon: FileText, name: "Prospectus_2026.pdf", size: "4.3 MB" },
  { icon: Package, name: "Asset_Pack_v2.zip", size: "28.5 MB" },
];

export default function SponsorsPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pt-32 sm:pt-40">
        <GradientMesh className="opacity-50" />
        <div className="container-x relative">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Reveal>
                <span className="eyebrow">
                  <Handshake className="h-3.5 w-3.5" />
                  Partner with Excellence
                </span>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight text-ink text-balance sm:text-5xl lg:text-6xl">
                  Elevate Your Brand at BUF 2026
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-muted sm:text-base">
                  Connect with the next generation of global leaders, innovators
                  and academic pioneers. Bamsayota University Fair offers
                  unparalleled corporate exposure and talent acquisition
                  opportunities.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Magnetic>
                    <Button href="#tiers" size="lg">
                      View Partnership Tiers
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Magnetic>
                  <Button href="#mediakit" variant="outline" size="lg">
                    <Download className="h-4 w-4" />
                    Download Prospectus
                  </Button>
                </div>
              </Reveal>
            </div>

            <Reveal direction="left">
              <div className="relative">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-ink via-iris-900 to-violet-600 shadow-float">
                  <div className="grain absolute inset-0 opacity-[0.1]" />
                  <div className="absolute inset-0 grid place-items-center">
                    <Handshake className="h-24 w-24 text-white/20" />
                  </div>
                </div>
                <div className="absolute -bottom-5 left-6 rounded-2xl border border-line bg-white px-5 py-4 shadow-card">
                  <p className="font-display text-2xl font-semibold text-ink">15k+</p>
                  <p className="text-[11px] uppercase tracking-wide text-ink-muted">
                    Annual Attendees
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Audience reach */}
      <section className="mt-16 border-y border-line bg-mist py-20 sm:mt-24 sm:py-24">
        <div className="container-x">
          <SectionHeading
            align="center"
            title="Unrivaled Audience Reach"
            description="Data-driven insights into our diverse and highly engaged student and professional demographic."
            className="mx-auto items-center"
          />
          <div className="mt-12">
            <AudienceReach />
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section id="tiers" className="scroll-mt-24 py-20 sm:py-24">
        <div className="container-x">
          <StrategicTiers />
        </div>
      </section>

      {/* Media kit + contact */}
      <section id="mediakit" className="scroll-mt-24 py-8 sm:py-12">
        <div className="container-x">
          <Reveal>
            <div className="grid gap-8 rounded-[2rem] border border-line bg-mist p-6 shadow-soft sm:p-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  Ready to lead with us?
                </h2>
                <p className="mt-3 max-w-md text-[15px] text-ink-muted">
                  Download our comprehensive media kit and partnership prospectus
                  for 2026. It contains detailed demographics, floor plans and case
                  studies from previous fairs.
                </p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {files.map((f) => (
                    <button
                      key={f.name}
                      className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card focus-ring"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-iris-100 bg-iris-50 text-iris-600">
                        <f.icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ink">
                          {f.name}
                        </span>
                        <span className="text-xs text-ink-faint">{f.size}</span>
                      </span>
                      <Download className="h-4 w-4 text-ink-faint transition-colors group-hover:text-iris-600" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-white p-6 shadow-soft">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Contact Relations
                </h3>
                <div className="mt-5 space-y-4">
                  <a
                    href={`mailto:${site.email}`}
                    className="flex items-start gap-3 focus-ring rounded-lg"
                  >
                    <Mail className="mt-0.5 h-4 w-4 text-iris-600" />
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                        Email Us
                      </span>
                      <span className="text-sm text-ink">{site.email}</span>
                    </span>
                  </a>
                  <a
                    href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}
                    className="flex items-start gap-3 focus-ring rounded-lg"
                  >
                    <Phone className="mt-0.5 h-4 w-4 text-iris-600" />
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
                        Direct Line
                      </span>
                      <span className="text-sm text-ink">{site.phone}</span>
                    </span>
                  </a>
                </div>
                <Button href="/register" variant="dark" className="mt-6 w-full">
                  Schedule a Call
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Trusted by */}
      <section className="py-16 sm:py-20">
        <div className="container-x">
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
            Trusted by Global Industry Leaders
          </p>
        </div>
        <div className="mt-8">
          <Marquee items={industryLeaders} duration="28s" />
        </div>
      </section>
    </>
  );
}
