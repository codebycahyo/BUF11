import { cn } from "@/lib/utils";

/**
 * Decorative, GPU-friendly aurora background built entirely from CSS
 * gradients — no images, perfect for Lighthouse & fully theme-controlled.
 */
export function GradientMesh({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-iris-400/30 blur-[120px]" />
      <div className="absolute right-0 top-10 h-[360px] w-[360px] rounded-full bg-violet-500/25 blur-[130px]" />
      <div className="absolute bottom-0 left-1/3 h-[300px] w-[420px] rounded-full bg-iris-200/40 blur-[120px]" />
    </div>
  );
}
