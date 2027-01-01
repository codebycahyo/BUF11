import { site } from "@/lib/site";

const benefits = [
  {
    num: "01",
    title: "Informasi Terpercaya",
    desc: "Informasi lengkap dan terpercaya tentang program studi, biaya, fasilitas, dan peluang langsung dari perguruan tinggi.",
  },
  {
    num: "02",
    title: "Bimbingan Memilih Jurusan",
    desc: "Membimbing siswa memilih jurusan sesuai minat dan bakat serta menekankan peran pendidikan lanjutan.",
  },
  {
    num: "03",
    title: "Bertemu Langsung",
    desc: "Wadah interaksi langsung siswa dengan perwakilan universitas dan mahasiswa dari tiap institusi peserta.",
  },
  {
    num: "04",
    title: "Kenal Beasiswa",
    desc: "Meningkatkan kesadaran siswa mengenai berbagai peluang beasiswa dan bantuan keuangan pendidikan tinggi.",
  },
];

const objectives = [
  "Memberikan informasi lengkap dan terpercaya tentang program studi, biaya, fasilitas, dan peluang.",
  "Menekankan peran pendidikan lanjutan dalam membangun keterampilan dan pengetahuan.",
  "Membimbing siswa memilih jurusan sesuai minat dan bakat.",
  "Menjadi wadah interaksi langsung dengan perwakilan universitas dan mahasiswa.",
  "Meningkatkan kesadaran tentang beasiswa dan bantuan keuangan.",
];

export function AboutMission() {
  return (
    <section id="tentang" className="py-16 sm:py-20 bg-white border-b border-line">
      <div className="container-x">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="eyebrow">Tentang BUF #11</span>
            <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink leading-tight">
              4 Manfaat &amp; Tujuan Utama BUF #11
            </h2>
            <p className="text-base text-ink-muted leading-relaxed">
              Banyak siswa mengalami kesulitan memilih kampus, jurusan, dan karier setelah lulus sekolah karena informasi yang terbatas. BUF #11 hadir untuk menjembatani kebutuhan tersebut secara langsung.
            </p>
            <div className="p-5 rounded-md bg-cream border-l border-line">
              <h3 className="font-display font-semibold text-ink text-base mb-1.5">
                Tema: {site.theme}
              </h3>
              <p className="text-sm text-ink-muted leading-relaxed">
                &ldquo;{site.themeSubtitle}&rdquo; mengajak siswa kelas XII — serta adik kelas X dan XI — menyiapkan langkah mandiri dalam merancang masa depan pendidikan tinggi.
              </p>
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              <strong className="text-ink">Sasaran peserta:</strong> Siswa kelas XII SMA Negeri 1 Bambanglipuro, diikuti juga oleh kelas X dan XI. Hari kedua (Selasa, 2 Februari 2027) terbuka untuk eksternal.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {benefits.map((b) => (
                <div
                  key={b.num}
                  className="bg-cream/65 hover:bg-cream rounded-md p-6 border border-line/20 hover:border-ink/20 transition-colors"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-ink text-white font-display font-semibold text-base mb-4">
                    {b.num}
                  </span>
                  <h3 className="font-display font-semibold text-lg text-ink mb-2">
                    {b.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl p-6 border border-line/20">
              <h3 className="font-display font-semibold text-base text-ink mb-3">
                5 Tujuan Kegiatan BUF #11
              </h3>
              <ol className="space-y-2 text-sm text-ink-muted list-decimal list-inside leading-relaxed">
                {objectives.map((obj) => (
                  <li key={obj}>{obj}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
