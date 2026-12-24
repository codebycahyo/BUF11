import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { universities } from "@/data/universities";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    "",
    "/acara",
    "/directory",
    "/sponsors",
    "/gallery",
    "/archive",
    "/panitia",
    "/kontak",
    "/register",
    "/presensi",
    "/kesan-pesan",
    "/privasi",
    "/ketentuan",
  ].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const unis = universities.map((u) => ({
    url: `${site.url}/directory/${u.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...routes, ...unis];
}
