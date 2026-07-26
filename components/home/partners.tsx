import { partners } from "@/data/sponsors";
import { Marquee } from "@/components/common/marquee";

export function Partners() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-faint">
          Our Strategic Partners
        </p>
      </div>
      <div className="mt-8">
        <Marquee items={partners} />
      </div>
    </section>
  );
}
