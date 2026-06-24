import { notFound } from "next/navigation";
import { jsonLd } from "@/lib/json-ld";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/server/db";
import { BlogPostClient } from "./_components/blog-post-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Cached blog-post fetch — revalidates hourly (next-cache-components skill). */
async function getPost(slug: string) {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("blog-post", `blog-post-${slug}`);
  return db.blogPost.findUnique({ where: { slug } });
}

export async function generateStaticParams() {
  const posts = await db.blogPost.findMany({ where: { published: true }, select: { slug: true } });
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: { absolute: `${post.title} | Lustre Blog` },
    description: post.excerpt,
    alternates: { canonical: `https://lustre.ae/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, url: `https://lustre.ae/blog/${post.slug}`, type: "article", publishedTime: post.publishedAt.toISOString(), authors: [post.authorName] },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post || !post.published) notFound();

  // Fetch related posts (same category, excluding current, max 3)
  const related = await db.blogPost.findMany({
    where: { published: true, category: post.category, slug: { not: slug } },
    orderBy: { publishedAt: "desc" },
    take: 3,
    select: { id: true, slug: true, title: true, excerpt: true, coverImage: true, publishedAt: true, category: true },
  }).catch(() => []);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    author: { "@type": "Organization", name: post.authorName },
    publisher: { "@type": "Organization", name: "Lustre" },
    datePublished: post.publishedAt.toISOString(),
    image: post.coverImage || undefined,
    mainEntityOfPage: `https://lustre.ae/blog/${post.slug}`,
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://lustre.ae/" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://lustre.ae/blog" },
      { "@type": "ListItem", position: 3, name: post.title },
    ],
  };

  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }} />
      <BlogPostClient
        title={post.title}
        excerpt={post.excerpt}
        content={post.content}
        category={post.category}
        authorName={post.authorName}
        publishedAt={post.publishedAt.toISOString()}
        coverImage={post.coverImage}
        slug={post.slug}
        tags={post.tags}
      />

      {/* Related posts */}
      {related.length > 0 && (
        <section className="py-16 bg-soft">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="font-display text-2xl font-medium mb-6">Related articles</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {related.map((rp) => (
                <a key={rp.id} href={`/blog/${rp.slug}`} className="group">
                  <div className="rounded-2xl bg-card border border-border overflow-hidden lift">
                    {rp.coverImage && (
                      <div className="aspect-video relative">
                        <img src={rp.coverImage} alt="" className="object-cover w-full h-full" loading="lazy" />
                      </div>
                    )}
                    <div className="p-4">
                      <p className="text-xs text-gold font-medium uppercase tracking-wider mb-1">{rp.category}</p>
                      <p className="font-medium text-sm leading-snug group-hover:text-gold transition-colors line-clamp-2">{rp.title}</p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
