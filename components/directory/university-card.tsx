import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import type { University } from "@/types";
import { cn } from "@/lib/utils";

/** Large editorial card with gradient cover — used on the homepage. */
export function FeatureUniversityCard({ uni }: { uni: University }) {
  return (
    <Link
      href={`/directory/${uni.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-[1.5rem] shadow-card focus-ring sm:aspect-[16/11]"
    >
      <div
        className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
        style={{ background: uni.gradient }}
      />
      <div className="grain absolute inset-0 opacity-[0.08]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
      <div className="relative flex h-full flex-col justify-end p-6 sm:p-7">
        <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md">
          {uni.tag} · {uni.location}
        </span>
        <h3 className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
          {uni.name}
        </h3>
        <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink transition-all duration-300 group-hover:gap-3">
          Explore Programs
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

/** Compact card with white body — used on the Directory grid. */
export function UniversityCard({
  uni,
  className,
}: {
  uni: University;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-all duration-500 hover:-translate-y-1 hover:border-iris-200 hover:shadow-card",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <div
          className="absolute inset-0 transition-transform duration-700 group-hover:scale-105"
          style={{ background: uni.gradient }}
        />
        <div className="grain absolute inset-0 opacity-[0.1]" />
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink shadow-soft backdrop-blur">
          {uni.tag}
        </span>
        <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-xl bg-white/90 font-display text-base font-bold text-iris-700 shadow-soft backdrop-blur">
          {uni.monogram}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold tracking-tight text-ink">
          {uni.name}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          <MapPin className="h-3 w-3" />
          {uni.country}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{uni.blurb}</p>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-faint">
            <Star className="h-3.5 w-3.5 text-iris-400" />
            {uni.ranking}
          </span>
          <Link
            href={`/directory/${uni.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-iris-700 transition-all hover:gap-2 focus-ring rounded-full"
          >
            View Profile
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
