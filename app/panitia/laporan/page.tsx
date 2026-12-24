import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { RealtimeReport } from "@/components/panitia/realtime-report";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Laporan Langsung Realtime Panitia",
  description: `Ringkasan statistik acara, sebaran kategori peserta, dan ranking booth secara langsung untuk ${site.fullName}.`,
  robots: { index: false, follow: false },
};

export default function PanitiaLaporanPage() {
  return (
    <>
      <PageHero
        eyebrow="Laporan Realtime"
        title="Monitor Laporan Langsung BUF #11"
        description="Ringkasan statistik live per kategori, ranking booth teramai, kandidat doorprize 5 booth, dan unduhan workbook Excel multi-sheet."
      >
        <Link href="/panitia/presensi" className="btn-secondary">
          ← Dashboard Data Panitia
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream min-h-[65vh]">
        <div className="container-x">
          <RealtimeReport />
        </div>
      </section>
    </>
  );
}
