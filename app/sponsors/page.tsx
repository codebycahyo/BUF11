import type { Metadata } from "next";
import { Download, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { officialSponsors, sponsorAdvantages, sponsorRules } from "@/data/sponsors";
import { PageHero } from "@/components/common/page-hero";
import { AudienceReach } from "@/components/sponsors/reach";
import { StrategicTiers } from "@/components/sponsors/tiers";
import { ProposalDownloadCard } from "@/components/sponsors/proposal-download-card";
import type { SponsorTierName } from "@/types";

export const metadata: Metadata = {
  title: "Sponsorship & Mitra",
  description: `Informasi paket sponsorship (Diamond hingga Bronze), bentuk kerja sama, dan ketentuan sponsor ${site.fullName}.`,
};

const TIER_ORDER: SponsorTierName[] = ["Diamond", "Platinum", "Gold", "Silver", "Bronze"];

const TIER_LOGO_BOX_SIZE: Record<SponsorTierName, string> = {
  Diamond: "h-28 w-56",
  Platinum: "h-24 w-48",
  Gold: "h-20 w-40",
  Silver: "h-16 w-32",
  Bronze: "h-14 w-28",
};

export default function SponsorsPage() {
  return (
    <>
      <PageHero
        eyebrow="Sponsorship & Kemitraan"
        title="Jadi Bagian dari BUF #11"
        description={`Bekerja sama dalam bentuk Barter, Dana, atau Donatur untuk menjangkau seluruh siswa ${site.location} dan pengunjung eksternal pada hari kedua.`}
      >
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <a
            href="#unduh-proposal"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm border border-line shadow-soft"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Proposal PDF</span>
          </a>
          <a
            href="#tiers"
            className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-md bg-white hover:bg-cream text-ink font-semibold text-sm border border-line/30 shadow-soft"
          >
            Lihat Paket Sponsor →
          </a>
          <a
            href={site.contacts.sponsorship.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-white hover:bg-cream  text-ink font-semibold text-sm  shadow-soft"
          >
            <Phone className="h-4 w-4" />
            <span>WhatsApp {site.contacts.sponsorship.name}</span>
          </a>
        </div>
      </PageHero>

      {/* Bentuk Kerja Sama */}
      <section className="py-14 bg-white border-b border-line">
        <div className="container-x">
          <div className="mb-8">
            <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink">
              Bentuk Kerja Sama Sponsorship
            </h2>
          </div>
          <AudienceReach />
        </div>
      </section>

      {/* Paket & Benefit */}
      <section id="tiers" className="scroll-mt-24 py-16 bg-cream border-b border-line">
        <div className="container-x">
          <StrategicTiers />
        </div>
      </section>

      {/* Keuntungan & Peraturan */}
      <section id="ketentuan" className="scroll-mt-24 py-16 bg-white border-b border-line">
        <div className="container-x">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-cream rounded-md p-6 sm:p-8 border border-line/20">
              <h2 className="font-display font-semibold text-xl text-ink mb-4">
                Keuntungan Menjadi Sponsor
              </h2>
              <ul className="space-y-3 text-sm text-ink-muted">
                {sponsorAdvantages.map((adv) => (
                  <li key={adv} className="flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-ink mt-2 shrink-0" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-cream rounded-md p-6 sm:p-8 border border-line/20 flex flex-col justify-between">
              <div>
                <h2 className="font-display font-semibold text-xl text-ink mb-4">
                  Peraturan Sponsorship
                </h2>
                <ul className="space-y-3 text-sm text-ink-muted mb-6">
                  {sponsorRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-ink-muted mt-2 shrink-0" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={site.contacts.sponsorship.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 py-3 rounded-md bg-white hover:bg-cream border border-line text-ink font-semibold text-sm text-center inline-flex items-center justify-center"
              >
                Hubungi Narahubung Sponsorship ({site.contacts.sponsorship.name} · {site.contacts.sponsorship.phone}) →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Unduh Proposal Resmi (Opsi 3: Catat Kontak + Unduh PDF) */}
      <section id="unduh-proposal" className="scroll-mt-24 py-14 bg-cream border-b border-line">
        <div className="container-x">
          <ProposalDownloadCard />
        </div>
      </section>

      {/* Area Logo Sponsor */}
      <section id="daftar-sponsor" className="scroll-mt-24 py-16 bg-cream">
        <div className="container-x">
          <div className="bg-white rounded-lg p-8 sm:p-12  text-center shadow-soft">
            <span className="eyebrow mb-3">Sponsor Resmi</span>
            <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink mb-4">
              Daftar Sponsor BUF #11
            </h2>

            {officialSponsors.length === 0 ? (
              <div className="max-w-xl mx-auto">
                <p className="inline-block px-5 py-2 rounded-full bg-cream border border-line/20 font-display font-semibold text-ink-muted text-lg my-3">
                  Segera hadir
                </p>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-6">
                  Logo sponsor resmi akan dikelompokkan per paket dari Diamond hingga Bronze dengan ukuran mengikuti hierarki paket setelah konfirmasi kerja sama.
                </p>
                <a
                  href={site.contacts.sponsorship.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm"
                >
                  Ajukan Kerja Sama Sponsorship ↗
                </a>
              </div>
            ) : (
              <div className="space-y-8 mt-6">
                {TIER_ORDER.map((tierName) => {
                  const list = officialSponsors.filter((s) => s.tier === tierName);
                  if (list.length === 0) return null;
                  return (
                    <div key={tierName}>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted mb-4">
                        Sponsor {tierName}
                      </h3>
                      <div className="flex flex-wrap justify-center gap-4">
                        {list.map((s) => (
                          <a
                            key={s.id}
                            href={s.url || "#daftar-sponsor"}
                            target={s.url ? "_blank" : undefined}
                            rel={s.url ? "noopener noreferrer" : undefined}
                            className={`${TIER_LOGO_BOX_SIZE[tierName]} bg-cream/40  rounded-md p-4 flex items-center justify-center`}
                          >
                            <img
                              src={s.logo}
                              alt={`Logo ${s.name}`}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
