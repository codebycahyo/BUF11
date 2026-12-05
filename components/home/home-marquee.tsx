"use client";

import {
  LogoMarquee,
  type LogoMarqueeItem,
} from "@/components/common/logo-marquee";
import { officialSponsors } from "@/data/sponsors";
import {
  sortUniversitiesForDisplay,
  universities,
} from "@/data/universities";

const campusItems: LogoMarqueeItem[] = sortUniversitiesForDisplay(universities).map(
  (uni) => ({
    id: `uni-${uni.id}`,
    name: uni.name,
    logo: uni.logo,
    monogram: uni.monogram,
    href: `/directory/${uni.slug}`,
  })
);

const sponsorItems: LogoMarqueeItem[] = officialSponsors.map((s) => ({
  id: `sponsor-${s.id}`,
  name: s.name,
  logo: s.logo,
  monogram: s.name.slice(0, 6),
  href: s.url,
}));

const marqueeItems = [...sponsorItems, ...campusItems];

export function HomeMarquee() {
  return (
    <section
      className="border-b border-line bg-white/85 py-4 backdrop-blur-sm"
      aria-label="Logo peserta dan sponsor"
    >
      <LogoMarquee items={marqueeItems} duration="42s" />
    </section>
  );
}
