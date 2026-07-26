import { Hero } from "@/components/home/hero";
import { Stats } from "@/components/home/stats";
import { MascotSection } from "@/components/home/mascot-section";
import { Empower } from "@/components/home/empower";
import { TopInstitutions } from "@/components/home/top-institutions";
import { ScheduleTimeline } from "@/components/home/schedule-timeline";
import { GalleryStrip } from "@/components/home/gallery-strip";
import { CtaBand } from "@/components/home/cta-band";
import { Partners } from "@/components/home/partners";
import { Faq } from "@/components/home/faq";
import { EventJsonLd } from "@/components/common/json-ld";

export default function HomePage() {
  return (
    <>
      <EventJsonLd />
      <Hero />
      <Stats />
      <MascotSection />
      <Empower />
      <TopInstitutions />
      <ScheduleTimeline />
      <GalleryStrip />
      <CtaBand
        title="Ready to define your path?"
        description="Join thousands of students and secure your future. Registration for BUF 2026 is now open. Limited seats available for exclusive masterclasses."
        primary={{ label: "Register for Free", href: "/register" }}
        secondary={{ label: "Become a Sponsor", href: "/sponsors" }}
      />
      <Partners />
      <Faq />
    </>
  );
}
