export const site = {
  name: "BUF 2026",
  fullName: "Bamsayota University Fair 2026",
  tagline: "The Future of Education is Here.",
  description:
    "BUF 2026 is the premier international university fair connecting future leaders with global institutions of excellence. Discover 50+ universities, 200+ workshops and scholarships across 15 countries.",
  url: "https://buf2026.edu",
  email: "partners@buf2026.edu",
  phone: "+1 (555) 092-2026",
  location: "Grand Convention Center",
  dates: "March 12 – 14, 2026",
  startDate: "2026-03-12T09:00:00+08:00",
  endDate: "2026-03-14T18:00:00+08:00",
  social: {
    x: "https://x.com",
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    youtube: "https://youtube.com",
  },
} as const;

export const nav = [
  { label: "Directory", href: "/directory" },
  { label: "Archive", href: "/archive" },
  { label: "Sponsors", href: "/sponsors" },
  { label: "Gallery", href: "/gallery" },
] as const;

export const stats = [
  { value: 50, suffix: "+", label: "Universities" },
  { value: 10, suffix: "k+", label: "Attendees" },
  { value: 15, suffix: "", label: "Countries" },
  { value: 200, suffix: "+", label: "Workshops" },
] as const;
