import type { MetadataRoute } from "next";
// import { db } from "@/lib/server/db";
import { SEO_SERVICES, SEO_AREAS, getSeoCombos } from "@/lib/seo";
import { QUESTION_PAGES, COMPARE_PAGES } from "@/lib/seo-extra";

const BASE = "https://lustre.ae";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${BASE}/ar`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/#pricing`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/#fleet`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/#areas`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/#reviews`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${BASE}/#contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/cookie-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const servicePages: MetadataRoute.Sitemap = SEO_SERVICES.map((s) => ({
    url: `${BASE}/services/${s.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.85,
  }));
  const locationPages: MetadataRoute.Sitemap = SEO_AREAS.map((a) => ({
    url: `${BASE}/locations/${a.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.85,
  }));
  const comboPages: MetadataRoute.Sitemap = getSeoCombos().map(({ service, area }) => ({
    url: `${BASE}/${service.slug}-${area.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.75,
  }));

  // Blog posts — wrap in try/catch so a DB failure doesn't break the entire sitemap
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    // const blogPosts = await db.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
    // blogPages = blogPosts.map((p) => ({
    //   url: `${BASE}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.65,
    // }));
  } catch {
    // If DB is unavailable, return sitemap without blog pages
  }

  // Question-based SEO pages
  const questionPages: MetadataRoute.Sitemap = QUESTION_PAGES.map((q) => ({
    url: `${BASE}/questions/${q.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.7,
  }));
  // Comparison SEO pages
  const comparePages: MetadataRoute.Sitemap = COMPARE_PAGES.map((c) => ({
    url: `${BASE}/compare/${c.slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.7,
  }));

  return [...staticPages, ...servicePages, ...locationPages, ...comboPages, ...blogPages, ...questionPages, ...comparePages];
}
