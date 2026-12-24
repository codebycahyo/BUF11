import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { BoothPortal } from "@/components/booth/booth-portal";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Portal Kepala Booth Universitas",
  description: `Live QR 1-menit dan rekap kunjungan booth perguruan tinggi ${site.fullName}.`,
  robots: { index: false, follow: false },
};

export default function BoothPortalPage() {
  return (
    <>
      <PageHero
        eyebrow="Portal Stand Kampus"
        title="Live QR & Pengunjung Booth"
        description="Halaman khusus kepala/penjaga booth perguruan tinggi untuk menampilkan QR stempel yang berganti tiap menit serta memantau jumlah pengunjung stand."
      >
        <Link href="/directory" className="btn-secondary">
          Direktori 30 Kampus →
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream min-h-[65vh]">
        <div className="container-x">
          <BoothPortal />
        </div>
      </section>
    </>
  );
}
