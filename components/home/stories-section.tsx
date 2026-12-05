"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { stories, type StoryItem } from "@/data/stories";
import { cn } from "@/lib/utils";

const STORY_FILTERS: Array<"Semua" | StoryItem["category"]> = [
  "Semua",
  "Perwakilan Kampus",
  "Talkshow",
  "Alumni & Siswa",
];

const ease = [0.22, 1, 0.36, 1] as const;

export function StoriesSection() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [filter, setFilter] = useState<"Semua" | StoryItem["category"]>("Semua");

  const visibleStories =
    filter === "Semua" ? stories : stories.filter((s) => s.category === filter);

  useEffect(() => {
    if (visibleStories.length === 0) return;
    const stillVisible = visibleStories.some((s) => stories[active]?.id === s.id);
    if (!stillVisible) {
      const first = stories.findIndex((s) => s.id === visibleStories[0].id);
      setActive(first >= 0 ? first : 0);
    }
  }, [filter, visibleStories, active]);

  const current = stories[active];

  const prev = () => setActive((i) => (i - 1 + stories.length) % stories.length);
  const next = () => setActive((i) => (i + 1) % stories.length);

  return (
    <section id="cerita" className="py-16 sm:py-20 bg-white border-b border-line">
      <div className="container-x space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="eyebrow mb-3">Cerita & suara kampus</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink mb-2">
              Kisah yang membantu kamu memutuskan
            </h2>
            <p className="text-sm text-ink-muted max-w-prose">
              Sorotan dari perwakilan kampus, narasumber talkshow, dan perspektif siswa sebelum
              memilih perguruan tinggi.
            </p>
          </div>
        </div>

        <FeaturedStory current={current} onPrev={prev} onNext={next} />

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori cerita">
          {STORY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={cn(
                "min-h-[40px] px-3.5 py-1.5 rounded-md border-2 text-xs font-semibold transition-colors focus-ring",
                filter === cat
                  ? "bg-ink text-white border-line"
                  : "bg-white text-ink border-line hover:border-ink/35"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {visibleStories.map((story, idx) => {
            const origIndex = stories.findIndex((s) => s.id === story.id);
            const isSelected = active === origIndex;
            return (
              <motion.article
                key={story.id}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.06, 0.18), ease }}
                className={cn(
                  "rounded-xl p-6 border-2 transition-shadow flex flex-col justify-between",
                  isSelected
                    ? "bg-white border-ink/25 shadow-soft"
                    : "bg-white/85 border-line hover:border-ink/35 hover:shadow-card"
                )}
              >
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-full bg-cream text-ink border border-line text-[11px] font-semibold mb-3">
                    {story.category}
                  </span>
                  <h3 className="font-display font-semibold text-base text-ink mb-1">
                    {story.author}
                  </h3>
                  <p className="text-xs font-semibold text-ink-muted mb-3">{story.affiliation}</p>
                  <p className="text-sm text-ink-muted leading-relaxed italic mb-4">
                    &ldquo;{story.quote}&rdquo;
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActive(origIndex >= 0 ? origIndex : 0)}
                    className={cn(
                      "min-h-[40px] px-3 py-2 rounded-md text-xs font-semibold border transition-colors focus-ring",
                      isSelected
                        ? "bg-ink text-white border-ink"
                        : "bg-cream text-ink border-line hover:bg-mist"
                    )}
                  >
                    {isSelected ? "Sedang ditampilkan" : "Tampilkan di kartu utama"}
                  </button>
                  <Link
                    href={story.href}
                    className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1"
                  >
                    <span>Selengkapnya</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FeaturedStory({
  current,
  onPrev,
  onNext,
}: {
  current: StoryItem;
  onPrev: () => void;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();

  return (
    <div className="bg-ink rounded-xl border border-line text-white p-7 sm:p-10 shadow-soft flex flex-col lg:flex-row justify-between gap-8 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          className="max-w-2xl"
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease }}
        >
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90 mb-3">
            {current.category}
          </span>
          <h3 className="font-display font-semibold text-2xl sm:text-3xl mb-2">{current.author}</h3>
          <p className="text-sm text-white/75 mb-4">{current.affiliation}</p>
          <p className="text-base sm:text-lg leading-relaxed italic opacity-90">
            &ldquo;{current.quote}&rdquo;
          </p>
          <p className="text-sm text-white/80 mt-4">{current.summary}</p>
        </motion.div>
      </AnimatePresence>
      <div className="flex flex-col sm:flex-row gap-3 shrink-0 self-end lg:self-center">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrev}
            className="min-h-[48px] min-w-[48px] rounded-md bg-white/10 hover:bg-white/20 border border-white/30 flex items-center justify-center transition-colors focus-ring"
            aria-label="Cerita sebelumnya"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={onNext}
            className="min-h-[48px] min-w-[48px] rounded-md bg-white/10 hover:bg-white/20 border border-white/30 flex items-center justify-center transition-colors focus-ring"
            aria-label="Cerita berikutnya"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
        <Link
          href={current.href}
          className="min-h-[48px] px-6 py-3 rounded-md bg-white text-ink font-semibold text-sm shrink-0 inline-flex items-center justify-center gap-2 hover:bg-cream transition-colors"
        >
          <span>Selengkapnya</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
