import Link from "next/link";
import { site } from "@/lib/site";

const paths = [
  {
    audience: "Siswa dan orang tua",
    desc: "Jadwal, daftar kampus, dan pertanyaan umum sebelum datang ke lokasi.",
    links: [
      { label: "Jadwal dua hari", href: "/acara" },
      { label: "30 kampus peserta", href: "/directory" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    audience: "Perguruan tinggi",
    desc: "Daftar institusi, sesi expo, dan kontak panitia pelaksana.",
    links: [
      { label: "Directory peserta", href: "/directory" },
      { label: "Hubungi panitia", href: "/kontak" },
      { label: "Rangkaian acara", href: "/acara" },
    ],
  },
  {
    audience: "Sponsor dan mitra",
    desc: "Paket kemitraan barter, dana, dan donatur untuk menjangkau pengunjung.",
    links: [
      { label: "Paket sponsor", href: "/sponsors" },
      { label: "Ketentuan", href: "/sponsors#ketentuan" },
      { label: "Narahubung sponsorship (Elvanviro)", href: site.contacts.sponsorship.waUrl, external: true },
    ],
  },
];

export function FindYourPath() {
  return (
    <section className="py-16 sm:py-20 bg-white border-b border-line">
      <div className="container-x">
        <div className="max-w-prose mb-12">
          <p className="eyebrow mb-3">Menurut peran Anda</p>
          <h2 className="section-title text-3xl sm:text-4xl">Temukan jalur yang tepat</h2>
          <p className="section-lead mt-3">
            Tiga pintu masuk untuk siswa, kampus mitra, dan sponsor — masing-masing mengarah ke halaman yang relevan.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {paths.map((card) => (
            <article key={card.audience} className="buf-card flex flex-col">
              <h3 className="font-display font-semibold text-xl text-ink mb-2">{card.audience}</h3>
              <p className="text-sm text-ink-muted leading-relaxed mb-6 flex-1">{card.desc}</p>
              <ul className="space-y-2 border-t border-line pt-5">
                {card.links.map((item) => (
                  <li key={item.label}>
                    {"external" in item && item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-ink hover:underline underline-offset-4 inline-flex items-center gap-1"
                      >
                        {item.label}
                        <span aria-hidden>↗</span>
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="text-sm font-medium text-ink hover:underline underline-offset-4"
                      >
                        {item.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
