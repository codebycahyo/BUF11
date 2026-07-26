export type University = {
  slug: string;
  name: string;
  location: string;
  country: string;
  tag: string;
  category: "STEM & Tech" | "Liberal Arts" | "Business & Law" | "Art & Design";
  blurb: string;
  gradient: string;
  monogram: string;
  ranking: string;
};

export type ScheduleItem = {
  time: string;
  day: string;
  title: string;
  description: string;
  track: string;
};

export type SponsorTier = {
  id: string;
  name: string;
  tier: string;
  featured?: boolean;
  dark?: boolean;
  perks: string[];
  cta: string;
};

export type ArchiveYear = {
  year: string;
  title: string;
  description: string;
  metrics: { label: string; value: string }[];
  gradient: string;
};

export type FaqItem = { q: string; a: string };

export type GalleryItem = {
  title: string;
  category: string;
  gradient: string;
  span?: "tall" | "wide";
};
