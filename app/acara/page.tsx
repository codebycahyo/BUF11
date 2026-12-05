import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { ScheduleTimeline } from "@/components/home/schedule-timeline";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Rangkaian Acara & Jadwal 2 Hari",
  description: `Rangkaian acara dan jadwal resmi ${site.fullName} pada ${site.dates} di ${site.location}.`,
};

export default function AcaraPage() {
  return (
    <>
      <PageHero
        eyebrow="Rangkaian Acara"
        title="Jadwal 2 Hari BUF #11"
        description={`${site.dates} (${site.startTime}) di ${site.location}. Hari kedua terbuka untuk peserta eksternal dan umum.`}
      />
      <section className="py-12 sm:py-16 bg-cream">
        <div className="container-x">
          <ScheduleTimeline />
        </div>
      </section>
    </>
  );
}
