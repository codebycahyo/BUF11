import Link from "next/link";
import { cn } from "@/lib/utils";
import { OwlMascot } from "@/components/common/owl-mascot";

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
      className={cn("group inline-flex items-center gap-2.5 focus-ring rounded-full", className)}
      aria-label="BUF 2026 — home"
    >
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-ink text-white transition-transform duration-500 group-hover:-rotate-6">
        <OwlMascot className="h-6 w-6" glow={false} />
      </span>
      <span
        className={cn(
          "font-display text-lg font-semibold tracking-tight",
          invert ? "text-white" : "text-ink",
        )}
      >
        BUF <span className="text-iris-600">2026</span>
      </span>
    </Link>
  );
}
