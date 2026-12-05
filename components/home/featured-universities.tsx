"use client";

import Link from "next/link";
import { Reveal } from "@/components/common/reveal";
import { StaggerItem, StaggerReveal } from "@/components/common/stagger-reveal";
import { sortUniversitiesForDisplay, universities } from "@/data/universities";
import { UniversityCard } from "@/components/directory/university-card";

const featured = sortUniversitiesForDisplay(universities).slice(0, 4);

export function FeaturedUniversities() {
  return (
    <section
      aria-labelledby="featured-uni-heading"
      className="py-16 sm:py-20 bg-cream border-b border-line"
    >
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <Reveal className="max-w-xl">
            <span className="eyebrow mb-3">Directory peserta</span>
            <h2 id="featured-uni-heading" className="display-section mb-2">
              Cuplikan 30 kampus peserta
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Urutan daftar mengikuti filter directory — telusuri PTN, PTS, politeknik, dan sekolah
              tinggi di halaman lengkap.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <Link href="/directory" className="btn-primary shrink-0">
              Buka directory lengkap →
            </Link>
          </Reveal>
        </div>

        <StaggerReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((uni) => (
            <StaggerItem key={uni.id}>
              <UniversityCard uni={uni} />
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}
