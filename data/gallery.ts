import type { GalleryItem } from "@/types";

export const gallery: GalleryItem[] = [
  { title: "Main Stage Keynote", category: "Keynote", gradient: "linear-gradient(135deg,#1E1B4B,#4338CA,#6366F1)", span: "tall" },
  { title: "Campus Networking Lounge", category: "Networking", gradient: "linear-gradient(135deg,#065F46,#059669,#34D399)" },
  { title: "Innovation Pavilion", category: "Tech Expo", gradient: "linear-gradient(135deg,#581C87,#9333EA,#C084FC)" },
  { title: "Interactive Learning Wall", category: "Tech Expo", gradient: "linear-gradient(135deg,#0C4A6E,#0891B2,#22D3EE)" },
  { title: "Collaborative Workshop", category: "Workshops", gradient: "linear-gradient(135deg,#1E293B,#334155,#64748B)", span: "wide" },
  { title: "Evening Culture Gala", category: "Culture", gradient: "linear-gradient(135deg,#701A75,#A21CAF,#E879F9)" },
  { title: "Graduation Celebration", category: "Culture", gradient: "linear-gradient(135deg,#9A3412,#EA580C,#FB923C)" },
  { title: "Admissions Roundtable", category: "Networking", gradient: "linear-gradient(135deg,#0F766E,#14B8A6,#5EEAD4)" },
  { title: "Scholarship Ceremony", category: "Keynote", gradient: "linear-gradient(135deg,#3730A3,#6D28D9,#A78BFA)", span: "tall" },
];

export const galleryFilters = [
  "All Moments",
  "Keynote",
  "Workshops",
  "Tech Expo",
  "Networking",
  "Culture",
];
