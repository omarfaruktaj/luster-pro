import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { QUESTION_PAGES, getQuestionPage } from "@/lib/seo-extra";
import { QuestionPageClient } from "./_components/question-page-client";


/** Cached question-page lookup — revalidates hourly (next-cache-components skill). */
async function getCachedQuestionPage(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("question-page", `question-page-${slug}`);
  return getQuestionPage(slug);
}

export function generateStaticParams() {
  return QUESTION_PAGES.map((q) => ({ slug: q.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const q = await getCachedQuestionPage(slug);
  if (!q) return {};
  return {
    title: { absolute: `${q.question} | Lustre Dubai` },
    description: q.answer.slice(0, 155),
    alternates: { canonical: `https://lustre.ae/questions/${q.slug}` },
    openGraph: { title: q.question, description: q.answer.slice(0, 155), url: `https://lustre.ae/questions/${q.slug}`, type: "article", siteName: "Lustre" },
    twitter: { card: "summary_large_image", title: q.question, description: q.answer.slice(0, 155) },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const q = await getCachedQuestionPage(slug);
  if (!q) notFound();

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [{ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } }],
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: "Questions", item: "https://lustre.ae/questions" },
      { "@type": "ListItem", position: 3, name: q.shortTitle },
    ],
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <QuestionPageClient page={q} allPages={QUESTION_PAGES} />
    </main>
  );
}
