export type InstitutionCategory = "PTN" | "PTS" | "Politeknik" | "Sekolah Tinggi";

export type University = {
  id: number;
  slug: string;
  name: string;
  category: InstitutionCategory;
  monogram: string;
  url: string;
  logo?: string;
};

export type ScheduleItem = {
  time: string;
  title: string;
  description: string;
};

export type DaySchedule = {
  id: string;
  label: string;
  date: string;
  title: string;
  description: string;
  isPublic: boolean;
  items: ScheduleItem[];
};

export type SponsorTierName = "Diamond" | "Platinum" | "Gold" | "Silver" | "Bronze";

export type SponsorTier = {
  id: string;
  tier: SponsorTierName;
  minValue: string;
  logoSize: string;
  websiteDuration: string;
  socialPromo: string;
  badgeText: string;
  perks: string[];
};

export type OfficialSponsor = {
  id: number;
  name: string;
  tier: SponsorTierName;
  logo: string;
  url?: string;
};

export type CommitteeMember = {
  role: string;
  name: string;
};

export type FaqItem = {
  num: string;
  q: string;
  a: string;
  note?: string;
};

export type ArchiveYear = {
  year: string;
  title: string;
  description: string;
};

export type GalleryItem = {
  title: string;
  category: string;
};
