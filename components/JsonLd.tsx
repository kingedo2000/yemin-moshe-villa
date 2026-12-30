import { CONTACT, SITE_NAME, SITE_URL } from "@/lib/site";

export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "VacationRental",
    name: SITE_NAME,
    description:
      "Entire private designer villa in Yemin Moshe, Jerusalem, with 4 bedrooms, rooftop Old City views, kosher kitchen, and private backyard.",
    url: SITE_URL,
    image: `${SITE_URL}/og.webp`,
    telephone: CONTACT.phoneTel,
    email: CONTACT.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jerusalem",
      addressRegion: "Jerusalem District",
      addressCountry: "IL",
    },
    numberOfRooms: 4,
    occupancy: { "@type": "QuantitativeValue", maxValue: 12 },
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
