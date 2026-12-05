"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { University } from "@/types";

export function UniversityCard({ uni }: { uni: University }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group glass-card flex flex-col justify-between rounded-xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-soft">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          {uni.logo && !imgError ? (
            <div className="w-14 h-14 rounded-md bg-white p-1.5 flex items-center justify-center shrink-0">
              <img
                src={uni.logo}
                alt={`Logo ${uni.name}`}
                loading="lazy"
                onError={() => setImgError(true)}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-14 h-14 rounded-md bg-cream flex items-center justify-center font-display font-semibold text-xs text-ink-muted shrink-0">
              {uni.monogram}
            </div>
          )}

          <span className="px-2.5 py-1 rounded-full bg-cream text-ink text-[11px] font-semibold">
            {uni.category}
          </span>
        </div>

        <h3 className="font-display text-base font-semibold text-ink leading-snug">
          {uni.name}
        </h3>
      </div>

      <div className="mt-5 pt-3 border-t border-line flex items-center justify-between gap-2 text-xs font-semibold">
        <Link
          href={`/directory/${uni.slug}`}
          className="inline-flex items-center gap-1 text-ink-muted hover:underline"
        >
          <span>Info Stand</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <a
          href={uni.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
        >
          <span>Situs Resmi</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
