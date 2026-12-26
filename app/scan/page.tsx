import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { BoothQrScanner } from "@/components/booth/booth-qr-scanner";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Scan QR Booth Kampus",
  description: `Pindai Live QR di meja 30 perguruan tinggi peserta ${site.fullName} langsung dari kamera web untuk mengumpulkan stempel booth.`,
};

export default function ScanBoothPage() {
  return (
    <>
      <PageHero
        eyebrow="Stempel Digital · 5 Booth Target"
        title="Scan QR Booth Kampus"
        description="Arahkan kamera ke Live QR yang tampil di layar meja booth perguruan tinggi. Stempel langsung tercatat ke E-Pass kamu tanpa pindah browser."
      >
        <Link href="/presensi" className="btn-secondary">
          Lihat E-Pass &amp; Progres →
        </Link>
        <Link href="/directory" className="btn-secondary">
          Daftar 30 Kampus →
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream min-h-[65vh]">
        <div className="container-x max-w-2xl space-y-6">
          <BoothQrScanner />

          <div className="rounded-lg border border-line/30 bg-white p-5 text-xs sm:text-sm text-ink-muted space-y-1.5">
            <p className="font-semibold text-ink">Tips Cepat:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Pastikan kamu sudah mengisi presensi 1x di <Link href="/presensi" className="underline text-ink font-semibold">/presensi</Link> agar E-Pass aktif tersimpan di HP ini.</li>
              <li>Live QR di layar booth berubah setiap 1 menit — cukup bidik ulang jika QR baru berganti.</li>
              <li>Kumpulkan minimal 5 stempel booth berbeda lalu tunjukkan E-Pass ke panitia untuk verifikasi doorprize.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
