import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin, CalendarDays } from "lucide-react";
import { universities, getUniversity } from "@/data/universities";
import { site } from "@/lib/site";
import { BoothCheckinCard } from "@/components/directory/booth-checkin-card";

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
  if (!uni) return { title: "Institusi Peserta" };
  return {
    title: `${uni.name} — Peserta BUF #11`,
    description: `${uni.name} (${uni.category}) berpartisipasi dalam ${site.fullName} pada ${site.dates} di ${site.location}.`,
  };
}

export default async function UniversityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uni = getUniversity(slug);
  if (!uni) notFound();

  return (
    <section className="py-14 sm:py-20 bg-cream min-h-[70vh]">
      <div className="container-x max-w-4xl">
        <Link
          href="/directory"
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-md bg-white border border-line/20 text-xs font-semibold text-ink hover:border-ink/35 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Daftar 30 Institusi</span>
        </Link>

        <Suspense fallback={null}>
          <BoothCheckinCard slug={uni.slug} campusName={uni.name} />
        </Suspense>

        <div className="bg-white rounded-lg  p-7 sm:p-10 shadow-soft">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-cream text-ink  text-xs font-semibold">
              {uni.category}
            </span>
            <span className="text-xs font-semibold text-ink-muted">
              Peserta #{uni.id} · {site.name}
            </span>
          </div>

          <h1 className="font-display font-semibold text-3xl sm:text-4xl text-ink mb-4">
            {uni.name}
          </h1>

          <p className="text-base text-ink-muted leading-relaxed mb-8">
            {uni.name} menjadi salah satu dari 30 institusi peserta {site.fullName}. Pada sesi
            pameran stand perguruan tinggi, stand dijaga langsung oleh mahasiswa dari institusi
            terkait yang siap menjawab pertanyaan seputar program studi, biaya kuliah, fasilitas,
            dan beasiswa.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-md bg-cream ">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-ink-muted mb-1">
                <CalendarDays className="h-4 w-4" />
                <span>Jadwal Kehadiran</span>
              </div>
              <p className="font-semibold text-sm text-ink">{site.dates}</p>
              <p className="text-xs text-ink-muted mt-0.5">Expo Stand di Hari ke-2 terbuka untuk umum</p>
            </div>
            <div className="p-4 rounded-md bg-cream ">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-ink-muted mb-1">
                <MapPin className="h-4 w-4" />
                <span>Lokasi Expo</span>
              </div>
              <p className="font-semibold text-sm text-ink">{site.location}</p>
              <p className="text-xs text-ink-muted mt-0.5">{site.address}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={uni.url}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-6 py-3 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center gap-2"
            >
              <span>Kunjungi Website Resmi Kampus</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              href="/acara"
              className="min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-cream  text-ink  font-semibold text-sm inline-flex items-center"
            >
              Lihat Jadwal Expo →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
