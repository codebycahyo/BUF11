import { EventJsonLd } from "@/components/common/json-ld";
import { Hero } from "@/components/home/hero";
import { FeaturedEvent } from "@/components/home/featured-event";
import { AboutMission } from "@/components/home/about-mission";
import { BufNumbers } from "@/components/home/buf-numbers";
import { CampusGroups } from "@/components/home/campus-groups";
import { FindYourPath } from "@/components/home/find-your-path";
import { ScheduleTeaser } from "@/components/home/schedule-teaser";
import { StoriesSection } from "@/components/home/stories-section";
import { GuestbookPreview } from "@/components/home/guestbook-preview";
import { GalleryStrip } from "@/components/home/gallery-strip";
import { SponsorsPreview } from "@/components/home/sponsors-preview";
import { Faq } from "@/components/home/faq";
import { CtaBand } from "@/components/home/cta-band";
import { ValuePillars } from "@/components/home/value-pillars";
import { FeaturedUniversities } from "@/components/home/featured-universities";
import { HomeMarquee } from "@/components/home/home-marquee";

export default function HomePage() {
  return (
    <>
      <EventJsonLd />
      <Hero />
      <HomeMarquee />
      <FeaturedEvent />
      <ValuePillars />
      <FeaturedUniversities />
      <AboutMission />
      <BufNumbers />
      <CampusGroups />
      <FindYourPath />
      <ScheduleTeaser />
      <StoriesSection />
      <GuestbookPreview />
      <GalleryStrip />
      <SponsorsPreview />
      <Faq />
      <CtaBand />
    </>
  );
}
