import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { GalleryGrid } from "@/components/gallery-grid";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery Dokumentasi",
  description: `Dokumentasi rangkaian pameran stand, talkshow, hiburan, dan photobooth ${site.fullName}.`,
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery BUF"
        title="Dokumentasi & Suasana BUF"
        description={`Album foto akan diunggah setelah acara. Sementara ini Anda bisa melihat kategori momen BUF #11 di ${site.location}.`}
      />
      <section className="py-12 sm:py-16 bg-cream">
        <div className="container-x">
          <GalleryGrid />
        </div>
      </section>
    </>
  );
}
