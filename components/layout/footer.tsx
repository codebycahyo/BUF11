import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { Logo } from "@/components/layout/logo";

const columns = [
  {
    title: "Navigasi",
    links: [
      { label: "Rangkaian acara", href: "/acara" },
      { label: "Directory kampus", href: "/directory" },
      { label: "Sponsorship", href: "/sponsors" },
      { label: "Galeri", href: "/gallery" },
      { label: "Arsip BUF", href: "/archive" },
    ],
  },
  {
    title: "Informasi",
    links: [
      { label: "Panitia", href: "/panitia" },
      { label: "Dashboard Panitia", href: "/panitia/presensi" },
      { label: "Laporan Realtime", href: "/panitia/laporan" },
      { label: "Portal Kepala Booth", href: "/booth" },
      { label: "Proyektor PJ Kelas", href: "/proyektor" },
      { label: "Kontak", href: "/kontak" },
      { label: "Presensi peserta", href: "/presensi" },
      { label: "Scan QR Booth", href: "/scan" },
      { label: "Kesan & pesan", href: "/kesan-pesan" },
      { label: "Privasi", href: "/privasi" },
      { label: "Ketentuan", href: "/ketentuan" },
      { label: "Portal SMANSABA", href: site.schoolUrl },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-white mt-20">
      <div className="container-x py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-md">
            <Logo invert />
            <p className="mt-5 text-sm text-white/80 leading-relaxed">{site.tagline}</p>
            <p className="mt-2 text-sm text-white/70">
              {site.dates} · {site.location}
            </p>
            <a
              href={site.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-white hover:underline"
            >
              Instagram {site.instagramHandle}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-medium uppercase tracking-[0.14em] text-white/50 mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => {
                  const isExternal = link.href.startsWith("http");
                  return (
                    <li key={link.label}>
                      {isExternal ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-white/85 hover:text-white hover:underline inline-flex items-center gap-1"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <Link href={link.href} className="text-sm text-white/85 hover:text-white hover:underline">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-8 border-t border-white/15 flex flex-col sm:flex-row justify-between gap-4 text-xs text-white/50">
          <p>© {new Date().getFullYear()} Panitia {site.fullName} · SMAN 1 Bambanglipuro</p>
          <p>
            <a href={`mailto:${site.contactEmail}`} className="hover:text-white">
              {site.contactEmail}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
