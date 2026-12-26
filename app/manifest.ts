import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.fullName,
    short_name: site.name,
    description: site.description,
    start_url: "/presensi",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#0A0A0A",
    lang: "id",
    icons: [
      {
        src: "/icon-buf11.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
