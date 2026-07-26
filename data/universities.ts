import type { University } from "@/types";

export const universities: University[] = [
  {
    slug: "arcane-dynamics",
    name: "University of Arcane Dynamics",
    location: "Singapore",
    country: "Singapore, Global Hub",
    tag: "Ranked Top 10 Globally",
    category: "STEM & Tech",
    blurb:
      "Where brilliance meets ambition. A global leader in human-centric AI, sustainable design and decentralized finance.",
    gradient: "linear-gradient(135deg,#4338CA,#7C3AED,#A855F7)",
    monogram: "AD",
    ranking: "Global Excellence Institute",
  },
  {
    slug: "stratford-institute",
    name: "Stratford Institute",
    location: "Cambridge, UK",
    country: "Cambridge, United Kingdom",
    tag: "Ivy League",
    category: "STEM & Tech",
    blurb:
      "A global leader in quantum computing and theoretical physics, fostering innovation for over three centuries.",
    gradient: "linear-gradient(135deg,#0F766E,#0E7490,#155E75)",
    monogram: "SI",
    ranking: "Est. 1687",
  },
  {
    slug: "aethelgard-tech",
    name: "Aethelgard Tech",
    location: "San Francisco, USA",
    country: "San Francisco, United States",
    tag: "Global Top 10",
    category: "STEM & Tech",
    blurb:
      "The epicenter of Silicon Valley research, specializing in artificial intelligence and sustainable urban design.",
    gradient: "linear-gradient(135deg,#7C3AED,#C026D3,#DB2777)",
    monogram: "AT",
    ranking: "Innovation Leader",
  },
  {
    slug: "lyon-academy",
    name: "Lyon Academy",
    location: "Lyon, France",
    country: "Lyon, France",
    tag: "Research Hub",
    category: "Liberal Arts",
    blurb:
      "Pioneering the intersection of digital media, classical arts and contemporary philosophical studies.",
    gradient: "linear-gradient(135deg,#B45309,#D97706,#92400E)",
    monogram: "LA",
    ranking: "Cultural Pillar",
  },
  {
    slug: "oslo-bio-science",
    name: "Oslo Bio-Science",
    location: "Oslo, Norway",
    country: "Oslo, Norway",
    tag: "Carbon Neutral",
    category: "STEM & Tech",
    blurb:
      "Specialized in regenerative medicine and Arctic environmental science within a carbon-neutral campus.",
    gradient: "linear-gradient(135deg,#0E7490,#0891B2,#0369A1)",
    monogram: "OB",
    ranking: "Sustainability First",
  },
  {
    slug: "pacific-union",
    name: "Pacific Union",
    location: "Melbourne, Australia",
    country: "Melbourne, Australia",
    tag: "Law & Diplomacy",
    category: "Business & Law",
    blurb:
      "A premier destination for law, diplomacy and international relations in the Asia-Pacific region.",
    gradient: "linear-gradient(135deg,#15803D,#16A34A,#065F46)",
    monogram: "PU",
    ranking: "Asia-Pacific Leader",
  },
  {
    slug: "zurich-finance",
    name: "Zurich Finance",
    location: "Zurich, Switzerland",
    country: "Zurich, Switzerland",
    tag: "Business & Law",
    category: "Business & Law",
    blurb:
      "Global leader in financial engineering, ethical economics and banking technology research.",
    gradient: "linear-gradient(135deg,#1E293B,#334155,#0F172A)",
    monogram: "ZF",
    ranking: "Finance Authority",
  },
  {
    slug: "oxford-global-alliance",
    name: "Oxford Global Alliance",
    location: "United Kingdom",
    country: "Ivy League, United Kingdom",
    tag: "Ivy League",
    category: "Liberal Arts",
    blurb:
      "A centuries-old alliance of colleges shaping the world's leaders across humanities, law and the sciences.",
    gradient: "linear-gradient(135deg,#7C2D12,#9A3412,#78350F)",
    monogram: "OG",
    ranking: "Historic Excellence",
  },
  {
    slug: "helsinki-design-lab",
    name: "Helsinki Design Lab",
    location: "Helsinki, Finland",
    country: "Helsinki, Finland",
    tag: "Art & Design",
    category: "Art & Design",
    blurb:
      "The Nordic home of industrial design, immersive media and human-centered creative technology.",
    gradient: "linear-gradient(135deg,#BE185D,#DB2777,#9D174D)",
    monogram: "HD",
    ranking: "Design Vanguard",
  },
];

export const categories = [
  "All Institutions",
  "STEM & Tech",
  "Liberal Arts",
  "Business & Law",
  "Art & Design",
] as const;

export function getUniversity(slug: string) {
  return universities.find((u) => u.slug === slug);
}
