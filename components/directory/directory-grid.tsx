"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import { universities, categories } from "@/data/universities";
import { UniversityCard } from "@/components/directory/university-card";
import { cn } from "@/lib/utils";

const PAGE = 6;

export function DirectoryGrid() {
  const [active, setActive] = useState<string>("All Institutions");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE);

  const filtered = useMemo(() => {
    return universities.filter((u) => {
      const matchCat = active === "All Institutions" || u.category === active;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q) ||
        u.blurb.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [active, query]);

  const shown = filtered.slice(0, visible);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => {
                setActive(c);
                setVisible(PAGE);
              }}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-all focus-ring",
                active === c
                  ? "border-transparent bg-iris-600 text-white shadow-soft"
                  : "border-line bg-white text-ink-muted hover:border-iris-200 hover:text-ink",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE);
              }}
              placeholder="Search institutions…"
              className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus-ring"
              aria-label="Search institutions"
            />
          </div>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-muted">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-center text-ink-muted">
          No institutions match your search. Try another keyword.
        </p>
      ) : (
        <motion.div
          layout
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {shown.map((uni) => (
              <motion.div
                key={uni.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <UniversityCard uni={uni} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {visible < filtered.length && (
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => setVisible((v) => v + PAGE)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink shadow-soft transition-all hover:border-iris-300 hover:text-iris-700 focus-ring"
          >
            Load More Institutions
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
