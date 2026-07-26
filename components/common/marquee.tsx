import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  duration = "34s",
}: {
  items: string[];
  className?: string;
  duration?: string;
}) {
  return (
    <div className={cn("mask-fade-x overflow-hidden", className)}>
      <div
        className="flex w-max animate-marquee items-center gap-16 pr-16"
        style={{ ["--marquee-duration" as string]: duration }}
      >
        {[...items, ...items].map((item, i) => (
          <span
            key={i}
            className="select-none whitespace-nowrap font-display text-xl font-semibold tracking-tight text-ink-faint transition-colors hover:text-ink sm:text-2xl"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
