import Link from "next/link";
import { officialSponsors } from "@/data/sponsors";
import { site } from "@/lib/site";

export function SponsorsPreview() {
  return (
    <section className="py-16 sm:py-20 bg-white border-b border-line">
      <div className="container-x">
        <div className="bg-white rounded-lg border border-line p-8 sm:p-12 shadow-soft text-center">
          <span className="eyebrow mb-3">Sponsor &amp; Mitra</span>
          <h2 className="font-display font-semibold text-3xl sm:text-4xl text-ink mb-3">
            Sponsor Resmi BUF #11
          </h2>

          {officialSponsors.length === 0 ? (
            <div className="max-w-xl mx-auto">
              <p className="inline-block px-5 py-2 rounded-full bg-cream border border-line/20 font-display font-semibold text-ink-muted text-lg my-3">
                Segera hadir
              </p>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed mb-7">
                Logo sponsor resmi akan ditampilkan bertahap berdasarkan paket (Diamond hingga Bronze). Paket Diamond dan Platinum mendapatkan penayangan logo di website selama 1 tahun.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link
                  href="/sponsors"
                  className="min-h-[48px] px-6 py-3 rounded-md bg-white hover:bg-cream  text-ink  font-semibold text-sm shadow-soft inline-flex items-center justify-center"
                >
                  Jadi Sponsor →
                </Link>
                <a
                  href={site.contacts.sponsorship.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-6 py-3 rounded-md bg-ink hover:bg-ink-soft text-white font-semibold text-sm inline-flex items-center justify-center"
                >
                  WhatsApp {site.contacts.sponsorship.name} ↗
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
