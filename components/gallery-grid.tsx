"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Maximize2 } from "lucide-react";
import { gallery, galleryFilters } from "@/data/gallery";
import { cn } from "@/lib/utils";

export function GalleryGrid() {
  const [active, setActive] = useState("All Moments");

  const filtered = useMemo(
    () =>
      active === "All Moments"
        ? gallery
        : gallery.filter((g) => g.category === active),
    [active],
  );

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {galleryFilters.map((f) => (
          <button
            key={f}
            onClick={() => setActive(f)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-medium transition-all focus-ring",
              active === f
                ? "border-transparent bg-iris-600 text-white shadow-soft"
                : "border-line bg-white text-ink-muted hover:border-iris-200 hover:text-ink",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <motion.div
        layout
        className="mt-10 grid auto-rows-[220px] grid-cols-2 gap-4 sm:auto-rows-[260px] lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((g) => (
            <motion.div
              key={g.title}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "group relative overflow-hidden rounded-2xl shadow-card",
                g.span === "tall" && "row-span-2",
                g.span === "wide" && "sm:col-span-2",
              )}
            >
              <div
                className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                style={{ background: g.gradient }}
              />
              <div className="grain absolute inset-0 opacity-[0.1]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white opacity-0 backdrop-blur-md transition-opacity duration-500 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
                  {g.category}
                </p>
                <p className="text-sm font-semibold text-white">{g.title}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <div className="mt-12 flex justify-center">
        <button className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-ink shadow-soft transition-all hover:border-iris-300 hover:text-iris-700 focus-ring">
          View More Archive
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
