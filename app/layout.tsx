import type { Metadata, Viewport } from "next";
import { Inter, Syne } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { CookieBanner } from "@/components/layout/cookie-banner";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GSC_VERIFICATION,
        },
      }
    : {}),
  title: {
    default: `${site.fullName} — ${site.theme}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Bamsayota University Fair",
    "BUF #11",
    "BUF 11",
    "SMA Negeri 1 Bambanglipuro",
    "Bambanglipuro",
    "You're On Your Own Now",
    "Pameran Kampus Bantul",
    "Beasiswa Kuliah",
  ],
  authors: [{ name: `Panitia ${site.fullName}` }],
  creator: `Panitia ${site.fullName}`,
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: site.url,
    title: `${site.fullName} — ${site.theme}`,
    description: site.description,
    siteName: site.fullName,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: site.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.fullName} — ${site.theme}`,
    description: site.description,
    images: ["/opengraph-image"],
  },
  alternates: { canonical: site.url },
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${syne.variable}`}>
      <body className="bg-canvas text-ink antialiased selection:bg-ink selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-[100] bg-ink text-white px-4 py-2 rounded-md text-sm font-semibold"
        >
          Langsung ke konten
        </a>
        <SmoothScroll />
        <Navbar />
        <main id="main-content" className="min-h-[60vh]">
          {children}
        </main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
