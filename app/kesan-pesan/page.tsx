import type { Metadata } from "next";
import Link from "next/link";
import { KesanPesanSection } from "@/components/guestbook/kesan-pesan-section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kesan & Pesan",
  description: `Kirim kesan, pesan, dan masukan untuk ${site.fullName} di ${site.location}. Kutipan pilihan ditampilkan secara anonim.`,
};

export default function KesanPesanPage() {
  return (
    <>
      <section className="section-divider bg-canvas">
        <div className="container-x py-8 sm:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="eyebrow">Evaluasi &amp; Apresiasi · 100% Anonim</p>
              <h1 className="mt-2.5 display-section text-balance">
                Kesan &amp; Pesan BUF #11
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-ink-muted">
                Beri rating bintang dan tuliskan pengalamanmu tanpa nama atau kelas.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link href="#suara-pengunjung" className="btn-secondary !min-h-[42px] !py-2 !px-4 !text-xs sm:!text-sm">
                Lihat Suara Pengunjung ↓
              </Link>
              <Link href="/presensi" className="btn-primary !min-h-[42px] !py-2 !px-4 !text-xs sm:!text-sm">
                Presensi Kehadiran →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-14 bg-cream border-b border-line">
        <div className="container-x">
          <KesanPesanSection />
        </div>
      </section>
    </>
  );
}
