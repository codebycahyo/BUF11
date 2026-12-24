import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { KesanPesanSection } from "@/components/guestbook/kesan-pesan-section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kesan & Pesan",
  description: `Kirim kesan, pesan, dan masukan untuk ${site.fullName} di ${site.location}. Kutipan pilihan ditampilkan secara anonim.`,
};

export default function KesanPesanPage() {
  return (
    <>
      <PageHero
        eyebrow="Evaluasi & Apresiasi"
        title="Kesan & Pesan BUF #11"
        description="Beri rating bintang dan tuliskan pengalamanmu tanpa nama atau kelas. Kutipan terpilih ditampilkan secara anonim di halaman ini."
      >
        <div className="flex flex-wrap gap-3">
          <Link href="#suara-pengunjung" className="btn-primary">
            Lihat Suara Pengunjung ↓
          </Link>
          <Link href="/presensi" className="btn-secondary">
            Isi Presensi Kehadiran →
          </Link>
        </div>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream border-b border-line">
        <div className="container-x">
          <KesanPesanSection />
        </div>
      </section>
    </>
  );
}
