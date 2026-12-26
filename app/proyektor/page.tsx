import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { ProjectorPortal } from "@/components/proyektor/projector-portal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Proyektor Presensi PJ Kelas",
  description: `Layar Live QR Presensi anti-tipsen yang berubah tiap menit untuk proyektor kelas ${site.fullName}.`,
  robots: { index: false, follow: false },
};

export default function ProyektorPage() {
  return (
    <>
      <PageHero
        eyebrow="Khusus PJ Kelas & Panitia"
        title="Proyektor QR Presensi Kelas"
        description="Tampilkan QR presensi dinamis 1-menit ke layar proyektor agar siswa hadir langsung saat scan dan tidak bisa titip absen lewat foto grup."
      >
        <Link href="/scan" className="btn-secondary">
          Kamera Scan Siswa (/scan) →
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream min-h-[65vh]">
        <div className="container-x">
          <ProjectorPortal />
        </div>
      </section>
    </>
  );
}
