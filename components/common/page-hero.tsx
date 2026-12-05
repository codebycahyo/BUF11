import { Reveal } from "@/components/common/reveal";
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
    <section className="section-divider bg-canvas">
      <div className="container-x py-14 sm:py-16">
        <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
          {eyebrow && (
            <Reveal>
              <p className="eyebrow">{eyebrow}</p>
            </Reveal>
          )}
          <Reveal delay={0.05}>
            <h1 className="mt-4 display-section text-balance">{title}</h1>
          </Reveal>
          {description && (
            <Reveal delay={0.1}>
              <p className={cn("mt-4 section-lead", align === "center" && "mx-auto")}>{description}</p>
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
