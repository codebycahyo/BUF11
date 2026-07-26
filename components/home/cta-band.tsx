import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/common/reveal";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/common/magnetic";

export function CtaBand({
  eyebrow = "Ready to define your path?",
  title,
  description,
  primary,
  secondary,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
}) {
  return (
    <section className="py-8 sm:py-12">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-brand-gradient px-6 py-16 text-center shadow-glow sm:px-12 sm:py-20">
            <div
              aria-hidden
              className="absolute -left-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-white/15 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-violet-400/40 blur-3xl"
            />
            <div className="grain absolute inset-0 opacity-[0.08]" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white text-balance sm:text-5xl">
                {title}
              </h2>
              <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-base">
                {description}
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Magnetic>
                  <Button href={primary.href} variant="white" size="lg">
                    {primary.label}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Magnetic>
                <Button
                  href={secondary.href}
                  size="lg"
                  className="border border-white/40 bg-white/10 text-white hover:bg-white/20"
                >
                  {secondary.label}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
