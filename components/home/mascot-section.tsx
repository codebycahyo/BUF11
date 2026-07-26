import { Bot, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import { Button } from "@/components/ui/button";
import { OwlMascot } from "@/components/common/owl-mascot";

export function MascotSection() {
  return (
    <section className="bg-mist py-20 sm:py-28">
      <div className="container-x">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_30%_20%,#211f3a,#0C0B18)] shadow-float">
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-64 w-64 rounded-full bg-iris-500/20 blur-3xl" />
              </div>
              <div className="absolute inset-0 grid place-items-center">
                <OwlMascot className="h-44 w-44 animate-float" />
              </div>
              <div className="grain absolute inset-0 opacity-[0.06]" />
            </div>
          </Reveal>

          <div>
            <Reveal>
              <span className="eyebrow">
                <Bot className="h-3.5 w-3.5" />
                Meet Our Mascot
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl md:text-[2.75rem]">
                Say Hello to <span className="text-gradient">B.E.A.M!</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-[15px] leading-relaxed text-ink-muted sm:text-base">
                Introducing B.E.A.M (Bamsayota Educational AI Mascot), your
                intelligent companion for BUF 2026. Designed with futuristic
                geometric lines and a visionary spirit, B.E.A.M represents the
                bridge between traditional academic excellence and the
                technological frontiers of tomorrow.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-4 text-[15px] leading-relaxed text-ink-muted sm:text-base">
                B.E.A.M is more than just a mascot; it&apos;s a symbol of the
                guidance and clarity we aim to provide every student navigating
                their professional journey.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <Button href="/register" className="mt-8">
                Learn More About B.E.A.M
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Button>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
