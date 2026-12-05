"use client";

import { StaggerItem, StaggerReveal } from "@/components/common/stagger-reveal";

const pillars = [
  {
    title: "Konsultasi Jurusan",
    desc: "Bertanya langsung ke perwakilan kampus dan narasumber tentang program studi, prospek karier, dan jalur masuk.",
  },
  {
    title: "Jaringan Kampus",
    desc: "Satu hari, 30 institusi dari PTN, PTS, politeknik, dan sekolah tinggi — tanpa perlu kunjungan terpisah.",
  },
  {
    title: "Akses Beasiswa",
    desc: "Informasi KIP Kuliah, beasiswa kampus, dan skema biaya dari sumber resmi peserta pameran.",
  },
  {
    title: "Komunitas Siswa",
    desc: "Talkshow, hiburan, dan photobooth — suasana yang ramah untuk siswa kelas X–XII dan pengunjung eksternal (hari ke-2).",
  },
];

export function ValuePillars() {
  return (
    <section
      aria-labelledby="value-pillars-heading"
      className="py-16 sm:py-20 bg-white border-b border-line"
    >
      <div className="container-x">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="eyebrow mb-3">Mengapa BUF #11</span>
          <h2
            id="value-pillars-heading"
            className="font-display font-semibold text-3xl sm:text-4xl text-ink mb-3"
          >
            Pameran yang fokus pada keputusanmu
          </h2>
          <p className="text-base text-ink-muted leading-relaxed">
            Bukan sekadar mengisi waktu — BUF #11 dirancang agar siswa dan orang tua mendapat jawaban
            konkret sebelum memilih perguruan tinggi.
          </p>
        </div>

        <StaggerReveal className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((item) => (
            <StaggerItem key={item.title}>
              <div className="buf-card flex flex-col h-full transition-transform duration-300 hover:-translate-y-0.5">
                <h3 className="font-display font-semibold text-lg text-ink mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerReveal>
      </div>
    </section>
  );
}
