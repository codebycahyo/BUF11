import type { SponsorTier } from "@/types";

export const partners = [
  "GLOBAL ED",
  "FUTURE BANK",
  "TECH NEXUS",
  "UNIVERSE CO",
  "EDU FLOW",
];

export const industryLeaders = [
  "NEXUS",
  "QUANTUM",
  "ORBITAL",
  "GENESIS",
  "VERTEX",
];

export const reach = [
  { value: "85%", label: "Undergraduate Engagement", note: "+12% YoY", progress: 85 },
  { value: "42", label: "Participating Countries", note: "Global Outreach", progress: 70 },
  { value: "94%", label: "Sponsor Satisfaction Rate", note: "High Value", progress: 94 },
];

export const tiers: SponsorTier[] = [
  {
    id: "silver",
    name: "Silver",
    tier: "Tier 04",
    perks: ["Logo on website", "Booth in Exhibition Hall", "2 Staff Passes"],
    cta: "Enquire Now",
  },
  {
    id: "gold",
    name: "Gold",
    tier: "Tier 03",
    perks: ["All Silver Benefits", "Social Media Spotlight", "1 Workshop Session"],
    cta: "Enquire Now",
  },
  {
    id: "platinum",
    name: "Platinum",
    tier: "Tier 02",
    featured: true,
    perks: [
      "All Gold Benefits",
      "Main Stage Branding",
      "Recruitment Database",
      "VIP Dinner Invites",
    ],
    cta: "Request Proposal",
  },
  {
    id: "crystal",
    name: "Crystal",
    tier: "Tier 01",
    dark: true,
    perks: [
      "Bespoke Strategic Integration",
      "Headline Sponsorship",
      "Keynote Speaking Slot",
      "Exclusive Access",
    ],
    cta: "Exclusive Access",
  },
];
