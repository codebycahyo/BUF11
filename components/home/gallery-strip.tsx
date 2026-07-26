import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gallery } from "@/data/gallery";
import { Reveal } from "@/components/common/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export function GalleryStrip() {
  const items = gallery.slice(0, 4);
  return (
    <section className="py-20 sm:py-28">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            title="Experience BUF"
            description="Moments from our previous world-class fairs."
          />
          <Reveal delay={0.1}>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-iris-700 transition-all hover:gap-2.5 focus-ring rounded-full"
            >
              View Full Gallery
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08}>
              <Link
                href="/gallery"
                className="group relative block aspect-[3/4] overflow-hidden rounded-2xl shadow-card focus-ring"
              >
                <div
                  className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
                  style={{ background: item.gradient }}
                />
                <div className="grain absolute inset-0 opacity-[0.1]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/70">
                    {item.category}
                  </p>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
