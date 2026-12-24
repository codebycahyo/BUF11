import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KesanPesanSection } from "@/components/guestbook/kesan-pesan-section";

export function GuestbookPreview() {
  return (
    <section id="kesan-pesan" className="py-16 sm:py-20 bg-cream border-b border-line">
      <div className="container-x">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="eyebrow mb-3">Suara Pengunjung · Anonim</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink">
              Kesan &amp; Pesan BUF #11
            </h2>
            <p className="mt-2 text-sm text-ink-muted max-w-prose">
              Langsung pilih rating bintang dan tuliskan kesanmu di sini tanpa nama atau kelas. Kutipan terpilih ditampilkan secara anonim.
            </p>
          </div>
          <Link href="/kesan-pesan" className="btn-secondary shrink-0">
            <span>Buka Halaman Khusus</span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <KesanPesanSection />
      </div>
    </section>
  );
}
