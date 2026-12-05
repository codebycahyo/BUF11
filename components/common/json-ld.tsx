import { site } from "@/lib/site";

export function EventJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: site.fullName,
    alternateName: site.name,
    description: site.description,
    startDate: site.startDate,
    endDate: site.endDate,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: site.location,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Samas Km. 18",
        addressLocality: "Bambanglipuro",
        addressRegion: "DI Yogyakarta",
        postalCode: "55764",
        addressCountry: "ID",
      },
    },
    image: [`${site.url}/opengraph-image`],
    organizer: {
      "@type": "Organization",
      name: `Panitia ${site.fullName}`,
      url: site.url,
      sameAs: [site.social.instagram],
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
