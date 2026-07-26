import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Award,
  Compass,
  DraftingCompass,
  MapPin,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { universities, getUniversity } from "@/data/universities";
import { site } from "@/lib/site";
import { Reveal } from "@/components/common/reveal";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { CtaBand } from "@/components/home/cta-band";
import { EligibilityChecker } from "@/components/directory/eligibility-checker";

export function generateStaticParams() {
  return universities.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const uni = getUniversity(slug);
  if (!uni) return { title: "Institution" };
  return {
    title: uni.name,
    description: `${uni.name} — ${uni.blurb} Discover programs, scholarships and admissions at BUF 2026.`,
  };
}

const majors = [
  {
    icon: Sparkles,
    title: "Human-Centric AI Systems",
    desc: "Bridging the gap between neural computation and intuitive user experience design.",
    popular: true,
  },
  {
    icon: DraftingCompass,
    title: "Sustainable Urban Design",
    desc: "Redefining carbon-neutral habitats for 2050.",
  },
  {
    icon: TrendingUp,
    title: "Quantum Finance",
    desc: "Algorithmic mastery in decentralized markets.",
  },
];

const scholarships = [
  {
    icon: Sparkles,
    title: "The Visionary Fellowship",
    desc: "100% tuition coverage + living stipend for top-tier research projects.",
  },
  {
    icon: Award,
    title: "Global Impact Grant",
    desc: "Up to $50,000 for students focusing on climate and social equity.",
  },
];

export default async function UniversityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uni = getUniversity(slug);
  if (!uni) notFound();

  return (
    <>
      {/* Hero */}
      <section className="relative">
        <div className="relative h-[62vh] min-h-[440px] w-full overflow-hidden">
          <div className="absolute inset-0" style={{ background: uni.gradient }} />
          <div className="grain absolute inset-0 opacity-[0.1]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
        </div>

        <div className="container-x">
          <div className="relative -mt-40 pb-4 sm:-mt-44">
            <Reveal>
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex items-end gap-5">
                  <span className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl border border-line bg-white font-display text-3xl font-bold text-iris-700 shadow-card sm:h-28 sm:w-28">
                    {uni.monogram}
                  </span>
                  <div className="pb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                      {uni.ranking}
                    </p>
                    <h1 className="mt-2 font-display text-3xl font-semibold leading-none tracking-tight text-white sm:text-5xl">
                      {uni.name}
                    </h1>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-white/85">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        {uni.country}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="h-4 w-4" />
                        {uni.tag}
                      </span>
                    </div>
                  </div>
                </div>
                <Button href="/register" size="lg" className="shrink-0">
                  Register Interest
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Featured Majors */}
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            title="Featured Majors"
            description={`Discover the programs that are shaping the future of technology, design and business at ${uni.name}.`}
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <Reveal>
              <div className="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[1.5rem] p-7 shadow-card">
                <div className="absolute inset-0" style={{ background: uni.gradient }} />
                <div className="grain absolute inset-0 opacity-[0.1]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="relative">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-iris-700">
                    Most Popular
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-semibold text-white sm:text-3xl">
                    {majors[0].title}
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-white/80">
                    {majors[0].desc}
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-6">
              {majors.slice(1).map((m, i) => (
                <Reveal key={m.title} delay={i * 0.08}>
                  <div className="flex h-full flex-col justify-between rounded-[1.5rem] border border-line bg-iris-50/60 p-7 shadow-soft transition-all duration-500 hover:-translate-y-1 hover:shadow-card">
                    <m.icon className="h-7 w-7 text-iris-600" />
                    <div className="mt-8">
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {m.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-iris-700/80">{m.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scholarships + Eligibility */}
      <section className="border-y border-line bg-mist py-20 sm:py-24">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading
                title="Investing in Potential"
                description="We believe that brilliance should never be hindered by financial constraints. Our 2026 scholarship program offers full and partial funding for visionary students."
              />
              <div className="mt-8 space-y-4">
                {scholarships.map((s, i) => (
                  <Reveal key={s.title} delay={i * 0.08}>
                    <div className="flex gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-iris-100 bg-iris-50 text-iris-600">
                        <s.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-[15px] font-semibold text-ink">
                          {s.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">{s.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal direction="left">
              <EligibilityChecker />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Experience gallery */}
      <section className="py-20 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              title={`Experience ${uni.location.split(",")[0]}`}
              description="Take a visual tour through our state-of-the-art facilities and previous fair setups."
            />
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-iris-700 transition-all hover:gap-2.5 focus-ring rounded-full"
            >
              <Compass className="h-4 w-4" />
              Full Gallery
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="relative aspect-square overflow-hidden rounded-2xl shadow-soft">
                  <div
                    className="absolute inset-0 transition-transform duration-700 hover:scale-110"
                    style={{
                      background: uni.gradient,
                      filter: `hue-rotate(${i * 24}deg)`,
                    }}
                  />
                  <div className="grain absolute inset-0 opacity-[0.1]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Ready to define your trajectory?"
        description={`Join thousands of students and academic pioneers at BUF 2026. Secure your spot at ${site.name}'s exclusive showcase and start your journey today.`}
        primary={{ label: "Register for Fair", href: "/register" }}
        secondary={{ label: "Download Brochure", href: "/sponsors" }}
      />
    </>
  );
}
