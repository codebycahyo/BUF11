import type { Metadata } from "next";
import { PageHero } from "@/components/common/page-hero";
import { DirectoryGrid } from "@/components/directory/directory-grid";

export const metadata: Metadata = {
  title: "University Directory",
  description:
    "Explore the world's leading academic institutions participating in the 2026 Bamsayota University Fair. Filter by STEM, Liberal Arts, Business & Law and Art & Design.",
};

export default function DirectoryPage() {
  return (
    <>
      <PageHero
        eyebrow="Institutions"
        title="University Directory"
        description="Explore the world's leading academic institutions participating in the 2026 Bamsayota University Fair."
      />
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <DirectoryGrid />
        </div>
      </section>
    </>
  );
}
