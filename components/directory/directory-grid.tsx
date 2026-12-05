"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { universities, categories, sortUniversitiesForDisplay } from "@/data/universities";
import { UniversityCard } from "@/components/directory/university-card";
import type { InstitutionCategory } from "@/types";
import { cn } from "@/lib/utils";

export function DirectoryGrid() {
  const searchParams = useSearchParams();
  const kategoriParam = searchParams.get("kategori") as InstitutionCategory | null;

  const [active, setActive] = useState<"Semua" | InstitutionCategory>(
    kategoriParam && categories.includes(kategoriParam) ? kategoriParam : "Semua"
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (kategoriParam && categories.includes(kategoriParam)) {
      setActive(kategoriParam);
    }
  }, [kategoriParam]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { Semua: universities.length };
    for (const u of universities) {
      map[u.category] = (map[u.category] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = universities.filter((u) => {
      const matchCat = active === "Semua" || u.category === active;
      const matchQuery =
        !q || u.name.toLowerCase().includes(q) || u.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
    return sortUniversitiesForDisplay(list);
  }, [active, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:flex-wrap sm:overflow-visible sm:pb-0 sm:mx-0 sm:px-0 snap-x snap-mandatory" role="group" aria-label="Filter kelompok kampus">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={cn(
                "shrink-0 snap-start min-h-[44px] rounded-md border-2 px-4 py-2 text-xs sm:text-sm font-semibold transition-colors focus-ring",
                active === c
                  ? "border-line bg-ink text-white"
                  : "border-line bg-white text-ink hover:border-ink/35"
              )}
            >
              {c} ({counts[c] || 0})
            </button>
          ))}
          </div>
          {(active !== "Semua" || query.trim()) && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActive("Semua");
              }}
              className="mt-2 text-sm font-semibold text-ink underline-offset-2 hover:underline focus-ring rounded px-1"
            >
              Reset pencarian & filter
            </button>
          )}
        </div>

        <div className="relative w-full sm:w-80 shrink-0">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama institusi..."
            aria-label="Cari nama institusi"
            className="w-full min-h-[44px] rounded-md border border-line/25 bg-white py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none focus-ring"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-10 rounded-md bg-white border-2 border-dashed border-line text-center">
          <p className="font-semibold text-ink mb-2">Tidak ada kampus yang cocok</p>
          <p className="text-sm text-ink-muted mb-4">
            {query.trim() ? `Tidak ketemu untuk "${query}".` : "Kategori ini kosong."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActive("Semua");
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-md bg-ink text-white font-semibold text-xs"
          >
            Tampilkan Semua 30 Institusi
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((uni) => (
            <UniversityCard key={uni.id} uni={uni} />
          ))}
        </div>
      )}
    </div>
  );
}
