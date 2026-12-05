import Link from "next/link";
import { site } from "@/lib/site";

export function ScheduleTeaser() {
  return (
    <section
      aria-labelledby="schedule-teaser-heading"
      className="py-14 sm:py-16 bg-cream border-b border-line"
    >
      <div className="container-x">
        <div className="buf-card flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">Jadwal resmi</p>
            <h2 id="schedule-teaser-heading" className="section-title text-2xl sm:text-3xl">
              Dua hari, satu pameran kampus lengkap
            </h2>
            <p className="section-lead mt-3 text-sm sm:text-base">
              {site.dates} · {site.startTime} · {site.location}. Hari kedua terbuka untuk peserta
              eksternal dan umum — lihat detail talkshow, pameran stand, dan photobooth di timeline
              lengkap.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link href="/acara#jadwal" className="btn-primary">
              Buka jadwal lengkap →
            </Link>
            <Link href="/register" className="btn-secondary">
              Konfirmasi kehadiran
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
