import { site } from "@/lib/site";

export function EventJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: site.fullName,
    description: site.description,
    startDate: site.startDate,
    endDate: site.endDate,
    eventAttendanceMode: "https://schema.org/MixedEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: site.location,
      address: "Grand Convention Center",
    },
    image: [`${site.url}/opengraph-image`],
    organizer: {
      "@type": "Organization",
      name: site.fullName,
      url: site.url,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${site.url}/register`,
    },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
