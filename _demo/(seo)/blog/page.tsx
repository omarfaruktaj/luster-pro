import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/server/db";
import { BlogListClient } from "./_components/blog-list-client";

export const metadata: Metadata = {
  title: "Blog — Car Care Tips, Guides & Dubai Auto News",
  description: "Expert car care tips, detailing guides, ceramic coating advice, and Dubai automotive news from the Lustre team.",
  alternates: { canonical: "https://lustre.ae/blog" },
  openGraph: { title: "Lustre Blog — Car Care Tips & Guides", description: "Expert car care tips and detailing guides from Dubai's premium mobile car wash.", url: "https://lustre.ae/blog", type: "website" },
};

/** Cached blog-post fetch — revalidates hourly (next-cache-components skill). */
async function getPublishedPosts() {
  "use cache";
  cacheLife({ revalidate: 3600 });
  cacheTag("blog-posts");
  return db.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    select: { id: true, slug: true, title: true, excerpt: true, category: true, tags: true, coverImage: true, authorName: true, publishedAt: true },
  });
}

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  const categories = Array.from(new Set(posts.map((p) => p.category)));
  return <BlogListClient posts={posts.map((p) => ({ ...p, publishedAt: p.publishedAt.toISOString() }))} categories={categories} />;
}
