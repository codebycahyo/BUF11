import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { PageHero } from "@/components/common/page-hero";
import { site } from "@/lib/site";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = {
  title: "Presensi & Konfirmasi Kehadiran Peserta",
  description: `Formulir presensi digital peserta, bukti hadir QR, dan informasi kehadiran ${site.fullName} di ${site.location}.`,
};

const highlights = [
  { icon: CalendarDays, label: site.dates, sub: `${site.startTime} · 2 hari kegiatan` },
  { icon: MapPin, label: site.location, sub: site.address },
  { icon: Users, label: "Sasaran Peserta", sub: site.audienceSummary },
];

export default function RegisterPage() {
  return (
    <>
      <PageHero
        eyebrow="E-Pass & Presensi Digital"
        title="Daftar E-Pass & Presensi BUF #11"
        description="Isi formulir singkat 1x untuk mendapatkan E-Pass Digital. Status kehadiran Hari 1 & Hari 2 otomatis tercatat saat kamu memindai QR Proyektor di kelas/lokasi."
      >
        <Link href="#form-konfirmasi" className="btn-secondary">
          Langsung ke formulir
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream border-b border-line">
        <div className="container-x">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 items-start">
            <div
              id="form-konfirmasi"
              className="lg:col-span-7 order-1 lg:order-2 scroll-mt-28"
            >
              <Suspense
                fallback={
                  <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted">
                    Memuat formulir presensi…
                  </div>
                }
              >
                <RegisterForm />
              </Suspense>
            </div>

            <aside className="lg:col-span-5 order-2 lg:order-1 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Ringkasan acara
                </h2>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  Butuh narahubung langsung? Buka{" "}
                  <Link href="/kontak" className="font-semibold text-ink underline-offset-2 hover:underline">
                    Kontak Panitia
                  </Link>
                  .
                </p>
              </div>

              <div className="space-y-3">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="flex items-start gap-4 rounded-lg border border-line bg-white p-4 shadow-soft"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line/25 bg-cream text-ink">
                      <h.icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink">{h.label}</p>
                      <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{h.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
