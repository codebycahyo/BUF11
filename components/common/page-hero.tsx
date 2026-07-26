import { Reveal } from "@/components/common/reveal";
import { GradientMesh } from "@/components/common/gradient-mesh";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = "left",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  children?: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <section className="relative overflow-hidden pt-32 sm:pt-40">
      <GradientMesh className="opacity-50" />
      <div className="container-x relative">
        <div
          className={cn(
            "max-w-3xl",
            align === "center" && "mx-auto text-center",
          )}
        >
          {eyebrow && (
            <Reveal>
              <span className="eyebrow">{eyebrow}</span>
            </Reveal>
          )}
          <Reveal delay={0.05}>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-tight text-ink text-balance sm:text-5xl lg:text-6xl">
              {title}
            </h1>
          </Reveal>
          {description && (
            <Reveal delay={0.1}>
              <p
                className={cn(
                  "mt-5 max-w-xl text-[15px] leading-relaxed text-ink-muted sm:text-lg",
                  align === "center" && "mx-auto",
                )}
              >
                {description}
              </p>
            </Reveal>
          )}
          {children && (
            <Reveal delay={0.15}>
              <div className="mt-8">{children}</div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
