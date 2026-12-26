"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, ScanLine, X } from "lucide-react";
import { navDropdowns, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [openMobile, setOpenMobile] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>("acara");
  const navRef = useRef<HTMLDivElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setActiveDropdown(null);
    setOpenMobile(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveDropdown(null);
        setOpenMobile(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setActiveDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = openMobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [openMobile]);

  useEffect(() => {
    if (openMobile) {
      mobileCloseRef.current?.focus();
    }
  }, [openMobile]);

  const currentDropdown = navDropdowns.find((d) => d.id === activeDropdown);

  return (
    <>
    <header className="sticky top-0 z-50 w-full pt-3 sm:pt-4 pointer-events-none">
      <div className="container-x">
        <div
          ref={navRef}
          className={cn(
            "pointer-events-auto relative transition-all duration-300",
            scrolled ? "glass-navbar-scrolled" : "glass-navbar-idle"
          )}
        >
      <div className="h-[68px] sm:h-[72px] flex items-center justify-between gap-3 lg:gap-4 px-4 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <Logo />
          <a
            href={site.schoolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden 2xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line bg-white text-xs font-semibold text-ink hover:border-ink/25 hover:bg-cream transition-colors shrink-0"
            title="Website Resmi SMAN 1 Bambanglipuro"
          >
            <span className="w-2 h-2 rounded-full bg-ink" />
            <span>bamsayota.id ↗</span>
          </a>
        </div>

        <div className="hidden md:flex items-center gap-1.5 flex-1 justify-end min-w-0">
        {/* Desktop Nav */}
        <nav className="flex items-center gap-0.5 xl:gap-1 flex-nowrap justify-end shrink min-w-0" aria-label="Navigasi utama">
          {navDropdowns.map((group) => {
            const isOpen = activeDropdown === group.id;
            return (
              <button
                key={group.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() => setActiveDropdown(isOpen ? null : group.id)}
                onMouseEnter={() => setActiveDropdown(group.id)}
                className={cn(
                  "min-h-[44px] px-2.5 lg:px-3 xl:px-4 py-2 rounded-lg text-xs xl:text-sm font-semibold inline-flex items-center gap-1 transition-all duration-300 focus-ring nav-link-underline shrink-0",
                  isOpen
                    ? "bg-ink/90 text-white shadow-sm"
                    : "text-ink hover:bg-white/50 hover:text-ink"
                )}
                data-active={isOpen ? "true" : undefined}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}
                />
              </button>
            );
          })}

          <Link
            href="/kesan-pesan"
            className="hidden lg:inline-flex min-h-[44px] px-2.5 xl:px-3 py-2 rounded-lg text-xs xl:text-sm font-semibold text-ink hover:bg-white/50 items-center shrink-0 transition-colors focus-ring whitespace-nowrap"
          >
            Kesan &amp; Pesan
          </Link>

          <Link
            href="/presensi"
            className="ml-1 xl:ml-1.5 btn-primary !min-h-[44px] !px-4 !py-2.5 !text-xs xl:!text-sm shrink-0 whitespace-nowrap"
          >
            <span>Presensi</span>
          </Link>
        </nav>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/scan"
            aria-label="Scan QR Booth"
            title="Scan QR Booth"
            className="min-w-[44px] min-h-[44px] grid place-items-center rounded-md border border-line/25 bg-white text-ink focus-ring"
          >
            <ScanLine className="h-4 w-4" />
          </Link>
          <Link
            href="/presensi"
            className="min-h-[44px] px-3.5 py-2 rounded-md border border-line/25 bg-cream text-ink text-xs font-semibold inline-flex items-center"
          >
            Presensi
          </Link>
          <button
            type="button"
            onClick={() => setOpenMobile((v) => !v)}
            aria-label={openMobile ? "Tutup menu" : "Buka menu"}
            aria-expanded={openMobile}
            className="min-w-[44px] min-h-[44px] grid place-items-center rounded-md border border-line/25 bg-white text-ink focus-ring"
          >
            {openMobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Dropdown with Highlight Card */}
      <AnimatePresence>
      {currentDropdown && (
        <motion.div
          key={currentDropdown.id}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          onMouseLeave={() => setActiveDropdown(null)}
          className="hidden md:block absolute left-0 right-0 top-full mt-2 rounded-xl glass-surface overflow-hidden shadow-soft"
        >
          <div className="py-6 px-5 grid grid-cols-12 gap-6">
            <div className="col-span-8 grid grid-cols-2 gap-3">
              {currentDropdown.items.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setActiveDropdown(null)}
                  className="p-4 rounded-xl border border-transparent hover:border-line/60 hover:bg-white/50 transition-all duration-300 flex flex-col justify-center"
                >
                  <span className="font-semibold text-ink text-sm mb-1">{item.label}</span>
                  <span className="text-xs text-ink-muted leading-relaxed">{item.desc}</span>
                </Link>
              ))}
            </div>

            <div className="col-span-4 rounded-xl glass-panel-dark p-5 flex flex-col justify-between">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full bg-cream text-ink text-[11px] font-semibold uppercase tracking-wider mb-3">
                  {currentDropdown.highlight.badge}
                </span>
                <p className="font-display font-semibold text-lg leading-snug">
                  {currentDropdown.highlight.title}
                </p>
              </div>
              <div className="mt-4">
                {"external" in currentDropdown.highlight && currentDropdown.highlight.external ? (
                  <a
                    href={currentDropdown.highlight.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-cream text-ink font-semibold text-xs hover:bg-mist transition-colors"
                  >
                    <span>{currentDropdown.highlight.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                ) : (
                  <Link
                    href={currentDropdown.highlight.href}
                    onClick={() => setActiveDropdown(null)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-cream text-ink font-semibold text-xs hover:bg-mist transition-colors"
                  >
                    <span>{currentDropdown.highlight.ctaLabel}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>

        </div>
      </div>
    </header>

      {/* Mobile Drawer — dirender di luar container backdrop-filter agar fixed inset-0 penuh satu layar */}
      {openMobile && (
        <div
          className="fixed inset-0 z-[70] md:hidden flex justify-end bg-ink/55 backdrop-blur-sm"
          onClick={() => setOpenMobile(false)}
          role="presentation"
        >
          <div
            className="w-[88%] max-w-sm bg-cream h-full shadow-2xl border-l border-line flex flex-col overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi mobile"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-white border-b border-line flex items-center justify-between shrink-0">
              <Logo />
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={() => setOpenMobile(false)}
                aria-label="Tutup menu"
                className="min-w-[44px] min-h-[44px] grid place-items-center rounded-md bg-cream text-ink focus-ring"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-3 flex-1">
              {navDropdowns.map((group) => {
                const isGroupOpen = openGroup === group.id;
                return (
                  <div
                    key={group.id}
                    className="bg-white rounded-md border border-line/20 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGroup(isGroupOpen ? null : group.id)}
                      aria-expanded={isGroupOpen}
                      className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between font-display font-semibold text-ink text-base focus-ring"
                    >
                      <span>{group.label}</span>
                      <span aria-hidden="true">{isGroupOpen ? "−" : "+"}</span>
                    </button>
                    {isGroupOpen && (
                      <div className="px-3 pb-3 space-y-1 border-t border-line/20 pt-2">
                        {group.items.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setOpenMobile(false)}
                            className="block min-h-[44px] px-3 py-2.5 rounded-md hover:bg-cream text-sm font-semibold text-ink"
                          >
                            <div>{item.label}</div>
                            <div className="text-xs text-ink-muted font-normal">{item.desc}</div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-2 space-y-2.5">
                <Link
                  href="/presensi"
                  onClick={() => setOpenMobile(false)}
                  className="btn-primary w-full !min-h-[48px] justify-center"
                >
                  Presensi &amp; Bukti Hadir
                </Link>
                <Link
                  href="/scan"
                  onClick={() => setOpenMobile(false)}
                  className="w-full min-h-[44px] px-5 py-3 bg-white border border-line/30 rounded-md font-semibold text-sm flex items-center justify-center gap-2 text-ink"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>Scan QR Booth (Kamera)</span>
                </Link>
                <Link
                  href="/kesan-pesan"
                  onClick={() => setOpenMobile(false)}
                  className="w-full min-h-[44px] px-5 py-3 bg-white border border-line/30 rounded-md font-semibold text-sm flex items-center justify-center text-ink"
                >
                  Kesan &amp; Pesan (Anonim)
                </Link>
                <Link
                  href="/sponsors#unduh-proposal"
                  onClick={() => setOpenMobile(false)}
                  className="w-full min-h-[44px] px-5 py-3 bg-white border border-line/30 rounded-md font-semibold text-sm flex items-center justify-center text-ink"
                >
                  Unduh Proposal PDF
                </Link>
                <Link
                  href="/kontak"
                  onClick={() => setOpenMobile(false)}
                  className="w-full min-h-[44px] px-5 py-3 bg-white border border-line/20 rounded-md font-semibold text-sm flex items-center justify-center text-ink"
                >
                  Hubungi Panitia
                </Link>
                <a
                  href={site.schoolUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 py-2.5 bg-white border border-line/20 rounded-md text-xs font-semibold text-ink flex items-center justify-center"
                >
                  Portal Sekolah: bamsayota.id ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
