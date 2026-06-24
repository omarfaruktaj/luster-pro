import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getSeoCombos, locationFaqs } from "@/lib/seo";
import { SeoLandingClient } from "./_components/seo-landing-client";

/** Cached SEO combo lookup — revalidates hourly (next-cache-components skill). */
async function getSeoCombo(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("seo-combo", `seo-combo-${slug}`);
  return getSeoCombos().find((c) => c.slug === slug) ?? null;
}

export function generateStaticParams() {
  return getSeoCombos().map((c) => ({ slug: c.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  // Match by full combo slug
  const combo = await getSeoCombo(slug);
  if (!combo) return {};
  const { service: s, area: a } = combo;
  const title = `${s.name} ${a.name} — From AED ${s.basePrice} | Lustre Dubai`;
  const desc = `Professional ${s.name.toLowerCase()} in ${a.name}, Dubai. ${s.tagline}. Eco-friendly, doorstep service, ${a.responseMin}-min avg response. Book in 60 seconds.`;
  return {
    title: { absolute: title },
    description: desc,
    alternates: {
      canonical: `https://lustre.ae/${slug}`,
      languages: { "en-AE": `https://lustre.ae/${slug}`, "ar-AE": `https://lustre.ae/ar/${slug}` },
    },
    openGraph: {
      title,
      description: desc,
      url: `https://lustre.ae/${slug}`,
      type: "website",
      locale: "en_AE",
      siteName: "Lustre",
    },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const combo = await getSeoCombo(slug);
  if (!combo) notFound();
  const { service, area } = combo;
  const faqs = locationFaqs(service, area);

  // JSON-LD schemas
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "AutoWash",
    name: `Lustre ${service.name} ${area.name}`,
    description: `${service.description} Servicing ${area.name}, Dubai.`,
    address: { "@type": "PostalAddress", addressLocality: area.name, addressRegion: "Dubai", addressCountry: "AE" },
    areaServed: area.name,
    priceRange: `AED ${service.basePrice}+`,
    geo: { "@type": "GeoCoordinates", latitude: area.lat, longitude: area.lng },
    openingHours: "Mo-Su 07:00-23:00",
    aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2147" },
  };
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: service.name,
    provider: { "@type": "AutoWash", name: "Lustre" },
    areaServed: { "@type": "Place", name: area.name },
    offers: { "@type": "Offer", price: service.basePrice, priceCurrency: "AED" },
    description: service.description,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: service.name, item: `https://lustre.ae/services/${service.slug}` },
      { "@type": "ListItem", position: 3, name: area.name, item: `https://lustre.ae/locations/${area.slug}` },
      { "@type": "ListItem", position: 4, name: `${service.name} ${area.name}` },
    ],
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(localBusinessSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <SeoLandingClient service={service} area={area} faqs={faqs} />
    </main>
  );
}
