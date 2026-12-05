import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: `Syarat dan ketentuan penggunaan informasi situs resmi ${site.fullName}.`,
};

export default function KetentuanPage() {
  return (
    <section className="py-14 sm:py-20 bg-cream min-h-[70vh]">
      <div className="container-x max-w-3xl">
        <div className="bg-white rounded-lg border border-line p-6 sm:p-10 shadow-soft">
          <span className="eyebrow mb-3">Syarat &amp; Ketentuan</span>
          <h1 className="font-display font-semibold text-3xl text-ink mb-4">
            Syarat &amp; Ketentuan {site.name}
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-ink-muted leading-relaxed">
            <p>
              Informasi pada {site.url} disusun berdasarkan Proposal Sponsorship {site.fullName} dan dapat diperbarui sesuai keputusan resmi panitia pelaksana.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              1. Waktu &amp; Kepesertaan Acara
            </h2>
            <p>
              Acara diselenggarakan pada {site.dates} ({site.startTime}) di {site.location}. Hari pertama dikhususkan untuk siswa sekolah, sedangkan hari kedua terbuka untuk peserta eksternal dan umum sesuai ketentuan sekolah.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              2. Ketentuan Sponsorship
            </h2>
            <p>
              Kerja sama sponsorship (Barter, Dana, maupun Donatur) mengikuti surat perjanjian bersama panitia. Dana sponsorship diberikan maksimal 5 hari setelah surat perjanjian ditandatangani, dan materi publikasi serta benefit dikoordinasikan bersama panitia.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              3. Daftar Institusi Peserta
            </h2>
            <p>
              Daftar 30 institusi peserta merujuk pada dokumen resmi panitia BUF #11. Informasi detail prodi, biaya kuliah, maupun beasiswa masing-masing kampus mengacu pada informasi resmi institusi terkait.
            </p>
          </div>
          <div className="mt-8">
            <Link
              href="/"
              className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md bg-ink text-white font-semibold text-sm"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
