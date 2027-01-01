"use client";

import { useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type LogoMarqueeItem = {
  id: string;
  name: string;
  logo?: string;
  monogram?: string;
  href?: string;
};

function LogoTile({ item }: { item: LogoMarqueeItem }) {
  const [imgError, setImgError] = useState(false);
  const showLogo = item.logo && !imgError;

  const inner = (
    <div
      className={cn(
        "flex h-12 w-[7.25rem] shrink-0 items-center justify-center rounded-lg border border-line/50 bg-white px-3 py-2",
        "opacity-80 grayscale transition-[opacity,filter] duration-300 hover:opacity-100 hover:grayscale-0"
      )}
    >
      {showLogo ? (
        <img
          src={item.logo}
          alt=""
          loading="eager"
          decoding="async"
          onError={() => setImgError(true)}
          className="max-h-9 max-w-full object-contain"
        />
      ) : (
        <span className="font-display text-[11px] font-semibold tracking-tight text-ink-muted text-center leading-tight">
          {item.monogram ?? item.name}
        </span>
      )}
    </div>
  );

  if (item.href) {
    const linkClass = "shrink-0 focus-ring rounded-lg";
    const label = item.name;
    if (/^https?:\/\//i.test(item.href)) {
      return (
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          title={label}
          aria-label={label}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={item.href} className={linkClass} title={label} aria-label={label}>
        {inner}
      </Link>
    );
  }

  return (
    <div className="shrink-0" title={item.name}>
      {inner}
    </div>
  );
}

export function LogoMarquee({
  items,
  className,
  duration = "52s",
}: {
  items: LogoMarqueeItem[];
  className?: string;
  duration?: string;
}) {
  const reduced = useReducedMotion();
  const track = items.length > 0 ? [...items, ...items] : [];

  if (items.length === 0) return null;

  if (reduced) {
    return (
      <div className={cn("flex flex-wrap justify-center gap-3 px-5", className)}>
        {items.map((item) => (
          <LogoTile key={item.id} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn("mask-fade-x overflow-hidden", className)}>
      <div
        className="flex w-max animate-marquee items-center gap-5"
        style={{ ["--marquee-duration" as string]: duration }}
      >
        {track.map((item, i) => (
          <LogoTile key={`${item.id}-${i}`} item={item} />
        ))}
      </div>
    </div>
  );
}
