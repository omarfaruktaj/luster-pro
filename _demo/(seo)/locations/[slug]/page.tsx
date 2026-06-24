import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { SEO_AREAS, getArea, SEO_SERVICES } from "@/lib/seo";
import { LocationLandingClient } from "./_components/location-landing-client";


/** Cached location-page lookup — revalidates hourly (next-cache-components skill). */
async function getLocationPage(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("location-page", `location-page-${slug}`);
  return getArea(slug);
}

export function generateStaticParams() {
  return SEO_AREAS.map((a) => ({ slug: a.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const area = await getLocationPage(slug);
  if (!area) return {};
  const title = `Mobile Car Wash ${area.name} — Doorstep Service | Lustre Dubai`;
  const desc = `Professional mobile car wash & detailing in ${area.name}, Dubai. Eco-friendly, doorstep service, ${area.responseMin}-min avg response. ${area.homes} covered. Book in 60 seconds.`;
  return {
    title: { absolute: title },
    description: desc,
    alternates: { canonical: `https://lustre.ae/locations/${area.slug}`, languages: { "en-AE": `https://lustre.ae/locations/${area.slug}`, "ar-AE": `https://lustre.ae/ar/locations/${area.slug}` } },
    openGraph: { title, description: desc, url: `https://lustre.ae/locations/${area.slug}`, type: "website", locale: "en_AE", siteName: "Lustre" },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const area = await getLocationPage(slug);
  if (!area) notFound();

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "AutoWash",
    name: `Lustre Mobile Car Wash ${area.name}`,
    description: `Mobile car wash and detailing service in ${area.name}, Dubai.`,
    address: { "@type": "PostalAddress", addressLocality: area.name, addressRegion: "Dubai", addressCountry: "AE" },
    areaServed: area.name,
    priceRange: "AED 49 - AED 1200",
    geo: { "@type": "GeoCoordinates", latitude: area.lat, longitude: area.lng },
    openingHours: "Mo-Su 07:00-23:00",
    telephone: "+97145551234",
    aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2147" },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: "Areas", item: "https://lustre.ae/#areas" },
      { "@type": "ListItem", position: 3, name: area.name },
    ],
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(localBusinessSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <LocationLandingClient area={area} services={SEO_SERVICES} />
    </main>
  );
}
