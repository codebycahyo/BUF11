"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareHeart, Star } from "lucide-react";
import { cn } from "@/lib/utils";

type PublicGuestbookItem = {
  id: string;
  rating: number;
  message: string;
  createdAt: string;
};

function formatDateId(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function GuestbookPreview() {
  const [items, setItems] = useState<PublicGuestbookItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/kesan-pesan")
      .then((r) => r.json())
      .then((data: { items?: PublicGuestbookItem[] }) => {
        if (Array.isArray(data.items)) {
          setItems(data.items.slice(0, 3));
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section id="kesan-pesan" className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow mb-3">Suara Pengunjung · Anonim</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink">
              Kesan &amp; Pesan BUF #11
            </h2>
            <p className="mt-2 text-sm text-ink-muted max-w-prose">
              Beri rating bintang dan kesanmu tanpa perlu menulis nama atau kelas. Kutipan terpilih dari panitia ditampilkan secara anonim di sini.
            </p>
          </div>
          <Link href="/kesan-pesan" className="btn-primary shrink-0">
            <span>Tulis Kesan &amp; Pesan</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        {!loaded ? (
          <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-ink-muted">
            Memuat kesan &amp; pesan…
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-cream text-ink border border-line/20">
                <MessageSquareHeart className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-display font-semibold text-base text-ink">
                  Jadilah yang pertama berbagi kesan &amp; pesan
                </p>
                <p className="text-sm text-ink-muted mt-0.5">
                  Cukup pilih bintang dan tulis pesan singkat — 100% anonim tanpa nama maupun kelas.
                </p>
              </div>
            </div>
            <Link href="/kesan-pesan" className="btn-secondary shrink-0">
              Buka Formulir →
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-line bg-white p-6 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5" aria-label={`Rating ${item.rating} dari 5`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={cn(
                            "h-4 w-4",
                            idx < item.rating ? "fill-amber-400 text-amber-500" : "text-line/40"
                          )}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-ink-muted">
                      {formatDateId(item.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-ink leading-relaxed">“{item.message}”</p>
                </div>
                <div className="mt-4 pt-3 border-t border-line/20 flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink-muted">Pengirim Anonim</span>
                  <Link href="/kesan-pesan" className="font-semibold text-ink hover:underline">
                    Ikut isi →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
