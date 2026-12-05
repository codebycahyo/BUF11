import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { DirectoryGrid } from "@/components/directory/directory-grid";

export const metadata: Metadata = {
  title: "30 Institusi Peserta (Directory)",
  description:
    "Daftar lengkap 30 perguruan tinggi peserta Bamsayota University Fair #11 di SMA Negeri 1 Bambanglipuro.",
};

export default function DirectoryPage() {
  return (
    <>
      <PageHero
        eyebrow="Universitas Peserta"
        title="30 Institusi Peserta BUF #11"
        description="Telusuri daftar 30 perguruan tinggi negeri, swasta, politeknik, dan sekolah tinggi yang hadir di Bamsayota University Fair ke-11."
      />
      <section className="py-12 sm:py-16 bg-cream">
        <div className="container-x">
          <Suspense fallback={<p className="text-sm font-semibold text-ink">Memuat daftar kampus...</p>}>
            <DirectoryGrid />
          </Suspense>
        </div>
      </section>
    </>
  );
}
