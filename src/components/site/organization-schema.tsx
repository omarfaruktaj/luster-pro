/**
 * Organization schema — injected site-wide for brand entity rich results.
 */
import { jsonLd } from "@/lib/json-ld";

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Lustre Mobile Car Wash & Detailing",
    legalName: "Lustre Mobile Car Wash LLC",
    url: "https://lustre.ae",
    logo: "https://lustre.ae/logo.svg",
    description: "Premium mobile car wash and detailing service across Dubai. Doorstep service, eco-friendly, transparent pricing.",
    foundingDate: "2021",
    founder: { "@type": "Person", name: "Lustre Founders" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dubai",
      addressRegion: "Dubai",
      addressCountry: "AE",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+97145551234",
      contactType: "customer service",
      availableLanguage: ["English", "Arabic"],
      hoursAvailable: "Mo-Su 07:00-23:00",
    },
    sameAs: [
      "https://www.instagram.com/lustre",
      "https://www.facebook.com/lustre",
      "https://www.linkedin.com/company/lustre",
      "https://twitter.com/lustre",
    ],
    areaServed: { "@type": "Country", name: "United Arab Emirates" },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />;
}
