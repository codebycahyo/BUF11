import Link from "next/link";
import { cn } from "@/lib/utils";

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
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-buf11.png"
        alt=""
        width={40}
        height={40}
        className={cn(
          "h-10 w-10 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105",
          invert && "rounded-md bg-white p-0.5"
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
