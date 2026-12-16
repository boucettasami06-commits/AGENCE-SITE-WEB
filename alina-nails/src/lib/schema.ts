import { site } from "@content/site";

const dayMap: Record<number, string> = {
  0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday",
};

/** Balisage Schema.org NailSalon (sous-type de BeautySalon / LocalBusiness). Uniquement des faits vérifiés. */
export function salonJsonLd() {
  const prices = site.pricing.tabs.flatMap((t) => t.items.map((i) => i.price));
  return {
    "@context": "https://schema.org",
    "@type": ["NailSalon", "BeautySalon"],
    "@id": `${site.url}/#salon`,
    name: site.brand.name,
    description: site.seo.description,
    url: site.url,
    telephone: site.contact.phone.replace(/\s/g, ""),
    image: `${site.url}/opengraph-image`,
    logo: `${site.url}/icon.svg`,
    priceRange: `CHF ${Math.min(...prices)}–${Math.max(...prices)}`,
    currenciesAccepted: "CHF",
    paymentAccepted: "Espèces, carte",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.postalCode,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      addressCountry: site.address.country,
    },
    containedInPlace: { "@type": "Place", name: `Centre de beauté ${site.brand.venue}` },
    areaServed: { "@type": "City", name: "Lausanne" },
    hasMap: site.address.directions,
    knowsAbout: ["Manucure russe", "Pose de semi-permanent", "Renforcement gel", "Nail art", "Pédicure"],
    founder: { "@type": "Person", name: site.brand.founder, jobTitle: site.brand.role },
    openingHoursSpecification: site.hours
      .filter((h) => h.open)
      .map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${dayMap[h.day]}`,
        opens: h.open,
        closes: h.close,
      })),
    // Pas d’aggregateRating : la note vient de Salonkee. Les règles Google
    // interdisent de baliser sur son propre site des avis collectés ailleurs.
    sameAs: [site.contact.instagram, site.contact.booking],
    potentialAction: {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: site.contact.booking, inLanguage: "fr-CH" },
      result: { "@type": "Reservation", name: "Rendez-vous manucure" },
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Prestations",
      itemListElement: site.pricing.tabs.map((tab) => ({
        "@type": "OfferCatalog",
        name: tab.label,
        itemListElement: tab.items.map((item) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: item.label },
          priceSpecification: {
            "@type": "PriceSpecification",
            priceCurrency: "CHF",
            ...(item.from ? { minPrice: item.price } : { price: item.price }),
          },
        })),
      })),
    },
  };
}
