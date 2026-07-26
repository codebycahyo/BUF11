import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { universities } from "@/data/universities";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { FeatureUniversityCard } from "@/components/directory/university-card";

export function TopInstitutions() {
  const featured = [
    universities.find((u) => u.slug === "oxford-global-alliance")!,
    universities.find((u) => u.slug === "arcane-dynamics")!,
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            title="Top Institutions"
            description="A curated selection of world-class universities attending BUF 2026."
          />
          <Reveal delay={0.1}>
            <Link
              href="/directory"
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink transition-all hover:gap-3 hover:border-iris-300 hover:text-iris-700 focus-ring"
            >
              View All Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {featured.map((uni, i) => (
            <Reveal key={uni.slug} delay={i * 0.1}>
              <FeatureUniversityCard uni={uni} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
