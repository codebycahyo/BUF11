import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: `Kebijakan privasi situs resmi ${site.fullName}.`,
};

export default function PrivasiPage() {
  return (
    <section className="py-14 sm:py-20 bg-cream min-h-[70vh]">
      <div className="container-x max-w-3xl">
        <div className="bg-white rounded-lg border border-line p-6 sm:p-10 shadow-soft">
          <span className="eyebrow mb-3">Kebijakan Privasi</span>
          <h1 className="font-display font-semibold text-3xl text-ink mb-4">
            Kebijakan Privasi Situs {site.name}
          </h1>
          <div className="space-y-4 text-sm sm:text-base text-ink-muted leading-relaxed">
            <p>
              Situs resmi {site.fullName} ({site.url}) dikelola sebagai pusat informasi kegiatan untuk siswa, orang tua, perguruan tinggi peserta, serta mitra sponsor di {site.location}.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              1. Data Presensi, Pemohon Proposal &amp; Kesan Pesan
            </h2>
            <p>
              Data yang Anda kirimkan melalui formulir presensi (<code>/presensi</code> atau <code>/register</code>) serta unduh proposal (<code>/sponsors</code>) disimpan ke database panitia {site.name} untuk verifikasi kehadiran dan tindak lanjut kemitraan. Formulir kesan &amp; pesan (<code>/kesan-pesan</code>) hanya mengumpulkan penilaian bintang dan teks masukan secara anonim tanpa nama maupun kelas.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              2. Penyimpanan Lokal di Peramban
            </h2>
            <p>
              Kami menyimpan pilihan preferensi cookie pada penyimpanan lokal peramban (<code>localStorage</code>) agar pemberitahuan cookie tidak muncul berulang kali.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              3. Tautan Layanan Pihak Ketiga
            </h2>
            <p>
              Situs ini memuat tautan menuju website resmi 30 perguruan tinggi peserta, Instagram {site.instagramHandle}, peta lokasi Google Maps, serta percakapan WhatsApp ke narahubung panitia. Ketika Anda membuka tautan eksternal tersebut, kebijakan privasi masing-masing layanan berlaku.
            </p>
            <h2 className="font-display font-semibold text-lg text-ink pt-2">
              4. Pertanyaan Privasi
            </h2>
            <p>
              Pertanyaan terkait informasi pada situs ini dapat disampaikan melalui narahubung panitia ({site.contacts.elvanviro.name} di {site.contacts.elvanviro.phone}).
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
