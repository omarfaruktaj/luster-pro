import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { COMPARE_PAGES, getComparePage } from "@/lib/seo-extra";
import { ComparePageClient } from "./_components/compare-page-client";


/** Cached compare-page lookup — revalidates hourly (next-cache-components skill). */
async function getCachedComparePage(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("compare-page", `compare-page-${slug}`);
  return getComparePage(slug);
}

export function generateStaticParams() {
  return COMPARE_PAGES.map((c) => ({ slug: c.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCachedComparePage(slug);
  if (!c) return {};
  return {
    title: { absolute: `${c.title} | Lustre Dubai` },
    description: c.metaDescription,
    alternates: { canonical: `https://lustre.ae/compare/${c.slug}` },
    openGraph: { title: c.title, description: c.metaDescription, url: `https://lustre.ae/compare/${c.slug}`, type: "article", siteName: "Lustre" },
    twitter: { card: "summary_large_image", title: c.title, description: c.metaDescription },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const c = await getCachedComparePage(slug);
  if (!c) notFound();

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: "Compare", item: "https://lustre.ae/compare" },
      { "@type": "ListItem", position: 3, name: c.title },
    ],
  };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: c.title,
    description: c.metaDescription,
    author: { "@type": "Organization", name: "Lustre" },
    publisher: { "@type": "Organization", name: "Lustre" },
    mainEntityOfPage: `https://lustre.ae/compare/${c.slug}`,
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }} />
      <ComparePageClient page={c} allPages={COMPARE_PAGES} />
    </main>
  );
}
