import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { BufQrCard } from "@/components/common/buf-graphics";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontak Panitia",
  description: `Narahubung resmi, WhatsApp, Instagram ${site.instagramHandle}, dan lokasi ${site.fullName}.`,
};

export default function KontakPage() {
  return (
    <>
      <PageHero
        eyebrow="Kontak Resmi"
        title="Hubungi Panitia BUF #11"
        description="Untuk pertanyaan seputar acara, kunjungan perguruan tinggi, maupun kerja sama sponsorship, silakan hubungi narahubung resmi kami."
      />

      <section className="py-12 sm:py-16 bg-cream">
        <div className="container-x">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="bg-white rounded-md p-6 border border-line shadow-soft flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-cream  text-xs font-semibold text-ink-muted mb-3">
                    {site.contacts.elvanviro.role}
                  </span>
                  <h2 className="font-display font-semibold text-xl text-ink mb-1">
                    {site.contacts.elvanviro.name}
                  </h2>
                  <p className="text-sm font-semibold text-ink-muted mb-5">
                    {site.contacts.elvanviro.phone}
                  </p>
                </div>
                <a
                  href={site.contacts.elvanviro.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center justify-center transition-colors"
                >
                  Chat WhatsApp →
                </a>
              </div>

              <div className="bg-white rounded-md p-6 border border-line shadow-soft flex flex-col justify-between">
                <div>
                  <span className="inline-block px-2.5 py-1 rounded-lg bg-cream  text-xs font-semibold text-ink mb-3">
                    {site.contacts.anita.role}
                  </span>
                  <h2 className="font-display font-semibold text-xl text-ink mb-1">
                    {site.contacts.anita.name}
                  </h2>
                  <p className="text-sm font-semibold text-ink-muted mb-5">
                    {site.contacts.anita.phone}
                  </p>
                </div>
                <a
                  href={site.contacts.anita.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-md bg-white hover:bg-cream  text-ink  font-semibold text-sm inline-flex items-center justify-center transition-colors"
                >
                  WhatsApp Sponsorship →
                </a>
              </div>

              <div className="sm:col-span-2 bg-white rounded-md p-6 border border-line/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase text-ink-muted mb-1">
                    Kanal Resmi BUF #11
                  </div>
                  <div className="font-display font-semibold text-lg text-ink">
                    Instagram {site.instagramHandle}
                  </div>
                  <p className="text-sm text-ink-muted">
                    Website:{" "}
                    <a href={site.url} className="font-semibold text-ink-muted underline">
                      {site.url}
                    </a>
                  </p>
                </div>
                <a
                  href={site.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 py-2.5 rounded-md bg-cream hover:bg-cream text-ink  font-semibold text-sm inline-flex items-center justify-center shrink-0 transition-colors"
                >
                  Buka Instagram ↗
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-md p-6 border border-line/20 flex flex-col sm:flex-row items-center gap-6">
                <BufQrCard />
                <div>
                  <h2 className="font-display font-semibold text-lg text-ink mb-1.5">
                    Pindai Kode QR
                  </h2>
                  <p className="text-sm text-ink-muted leading-relaxed mb-3">
                    Bagikan atau pindai kode QR ini untuk langsung membuka halaman utama {site.url}.
                  </p>
                  <p className="text-xs font-semibold text-ink-muted">
                    {site.location}
                    <br />
                    {site.address}
                  </p>
                </div>
              </div>

              <div className="rounded-md overflow-hidden h-56 /25 shadow-sm bg-white">
                <iframe
                  title="Peta Lokasi SMA Negeri 1 Bambanglipuro"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3951.5440556062413!2d110.30047499999999!3d-7.9425927!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e7affb8a4c7b677%3A0x6eef3efd3d08f143!2sSMA%20Negeri%201%20Bambanglipuro!5e0!3m2!1sid!2sid"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
