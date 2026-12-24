import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { committeeData } from "@/data/committee";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Panitia Pelaksana",
  description: `Susunan panitia pelaksana ${site.fullName} di ${site.location}.`,
};

export default function PanitiaPage() {
  return (
    <>
      <PageHero
        eyebrow="Panitia Pelaksana"
        title="Susunan Panitia BUF #11"
        description={`Pelindung, pengarah, penanggung jawab, pengurus inti, dan koordinator divisi pelaksana ${site.fullName} di ${site.location}.`}
      >
        <Link href="/panitia/presensi" className="btn-primary">
          Buka Dashboard Presensi &amp; Proposal →
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream">
        <div className="container-x space-y-12">
          <div>
            <h2 className="font-display font-semibold text-xl text-ink-muted mb-4">
              Pelindung, Pengarah &amp; Penanggung Jawab
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {committeeData.steering.map((person) => (
                <div
                  key={person.role}
                  className="bg-white rounded-md p-5 border border-line shadow-soft"
                >
                  <div className="text-xs font-semibold uppercase text-ink-muted mb-1">
                    {person.role}
                  </div>
                  <div className="font-display font-semibold text-base text-ink">
                    {person.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold text-xl text-ink-muted mb-4">
              Pengurus Inti
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {committeeData.core.map((person) => (
                <div
                  key={person.role}
                  className="bg-white rounded-md p-5 border border-line/20"
                >
                  <div className="text-xs font-semibold uppercase text-ink-muted mb-1">
                    {person.role}
                  </div>
                  <div className="font-display font-semibold text-base text-ink">
                    {person.name}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display font-semibold text-xl text-ink-muted mb-4">
              Koordinator Divisi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {committeeData.coordinators.map((person) => (
                <div
                  key={person.role}
                  className="bg-white rounded-md p-5 "
                >
                  <div className="text-xs font-semibold uppercase text-ink-muted mb-1">
                    {person.role}
                  </div>
                  <div className="font-display font-semibold text-base text-ink">
                    {person.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
