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
        description="Bagikan pengalaman dan masukanmu untuk panitia. Pesan pilihan dapat ditayangkan di halaman ini dengan identitas pengirim yang dirahasiakan."
      >
        <Link href="/presensi" className="btn-secondary">
          Isi Presensi Kehadiran →
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream border-b border-line">
        <div className="container-x">
          <KesanPesanSection />
        </div>
      </section>
    </>
  );
}
