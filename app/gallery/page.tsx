import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { GalleryGrid } from "@/components/gallery-grid";

export const metadata: Metadata = {
  title: "Gallery — Visual Echoes of Innovation",
  description:
    "Explore the defining moments from the Bamsayota University Fair 2026. A cinematic archive of human potential and technological brilliance.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Visual Echoes of <span className="text-gradient">Innovation.</span>
          </>
        }
        description="Explore the defining moments from the Bamsayota University Fair 2026. A cinematic archive of human potential and technological brilliance."
      />
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <GalleryGrid />
        </div>
      </section>
    </>
  );
}
