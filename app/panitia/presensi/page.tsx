import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/common/page-hero";
import { PresensiDashboard } from "@/components/panitia/presensi-dashboard";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Dashboard Presensi Panitia",
  description: `Panel rekap presensi peserta dan pengunduh proposal ${site.fullName}.`,
  robots: { index: false, follow: false },
};

export default function PanitiaPresensiPage() {
  return (
    <>
      <PageHero
        eyebrow="Internal Panitia"
        title="Rekap Presensi & Proposal BUF #11"
        description="Pantau kehadiran peserta secara real-time, check-in di meja registrasi, kelola kontak calon sponsor/kampus, dan cetak poster QR."
      >
        <Link href="/panitia" className="btn-secondary">
          ← Susunan Panitia
        </Link>
      </PageHero>

      <section className="py-12 sm:py-16 bg-cream min-h-[60vh]">
        <div className="container-x">
          <Suspense
            fallback={
              <div className="rounded-lg border border-line bg-white p-10 text-center text-sm text-ink-muted">
                Memuat panel panitia…
              </div>
            }
          >
            <PresensiDashboard />
          </Suspense>
        </div>
      </section>
    </>
  );
}
