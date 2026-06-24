import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { SEO_SERVICES, getService, SEO_AREAS } from "@/lib/seo";
import { ServiceLandingClient } from "./_components/service-landing-client";


/** Cached service-page lookup — revalidates hourly (next-cache-components skill). */
async function getServicePage(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("service-page", `service-page-${slug}`);
  return getService(slug);
}

export function generateStaticParams() {
  return SEO_SERVICES.map((s) => ({ slug: s.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServicePage(slug);
  if (!service) return {};
  const title = `${service.name} Dubai — From AED ${service.basePrice} | Mobile Doorstep Service | Lustre`;
  const desc = `${service.description} Professional mobile ${service.name.toLowerCase()} across Dubai. Eco-friendly, doorstep service, book in 60 seconds.`;
  return {
    title: { absolute: title },
    description: desc,
    alternates: { canonical: `https://lustre.ae/services/${service.slug}`, languages: { "en-AE": `https://lustre.ae/services/${service.slug}`, "ar-AE": `https://lustre.ae/ar/services/${service.slug}` } },
    openGraph: { title, description: desc, url: `https://lustre.ae/services/${service.slug}`, type: "website", locale: "en_AE", siteName: "Lustre" },
    twitter: { card: "summary_large_image", title, description: desc },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const service = await getServicePage(slug);
  if (!service) notFound();

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: service.name,
    provider: { "@type": "AutoWash", name: "Lustre", telephone: "+97145551234", areaServed: "Dubai" },
    description: service.description,
    offers: { "@type": "Offer", price: service.basePrice, priceCurrency: "AED", availability: "https://schema.org/InStock" },
    areaServed: SEO_AREAS.map((a) => ({ "@type": "Place", name: a.name })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: "Services", item: "https://lustre.ae/#services" },
      { "@type": "ListItem", position: 3, name: service.name },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      { "@type": "Question", name: `How much is ${service.name} in Dubai?`, acceptedAnswer: { "@type": "Answer", text: `Our ${service.name} starts from AED ${service.basePrice}. Final price depends on vehicle type and add-ons. Use our instant quote tool for an exact price.` } },
      { "@type": "Question", name: `How long does ${service.name} take?`, acceptedAnswer: { "@type": "Answer", text: `${service.name} typically takes ${service.durationMin} minutes at your doorstep.` } },
      { "@type": "Question", name: "Is the service eco-friendly?", acceptedAnswer: { "@type": "Answer", text: "Yes — we use premium pH-neutral, biodegradable, waterless and low-water formulas that save up to 200 litres per wash." } },
    ],
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <ServiceLandingClient service={service} />
    </main>
  );
}
