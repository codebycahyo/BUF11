import { cn } from "@/lib/utils";

export function Badge({
  children,
  className,
  tone = "iris",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "iris" | "neutral" | "dark";
}) {
  const tones = {
    iris: "border-iris-200 bg-iris-50 text-iris-700",
    neutral: "border-line bg-mist text-ink-muted",
    dark: "border-white/15 bg-white/10 text-white",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
