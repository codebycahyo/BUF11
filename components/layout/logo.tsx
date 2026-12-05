import Link from "next/link";
import { cn } from "@/lib/utils";
import { BufPenMark } from "@/components/common/buf-graphics";

export function Logo({
  className,
  invert = false,
}: {
  className?: string;
  invert?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5 focus-ring rounded-md p-1", className)}
      aria-label="BUF #11 — Beranda"
    >
      <BufPenMark
        className={cn(
          "h-10 w-10 shrink-0 transition-transform duration-300 group-hover:scale-105",
          invert && "border-2 border-white rounded-md"
        )}
      />
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "font-display text-base sm:text-lg font-semibold tracking-tight",
            invert ? "text-white" : "text-ink"
          )}
        >
          BUF #11
        </span>
        <span
          className={cn(
            "text-[11px] font-semibold",
            invert ? "text-white/90" : "text-ink-muted"
          )}
        >
          SMAN 1 Bambanglipuro
        </span>
      </span>
    </Link>
  );
}
