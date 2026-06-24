import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { SEO_SERVICES, SEO_AREAS, getSeoCombos } from "@/lib/seo";


/** SEO dashboard: sitemap stats, indexed pages, schema coverage, top keywords. */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [blogPosts, reviews, bookings, ratingAgg] = await Promise.all([
    db.blogPost.count({ where: { published: true } }),
    db.review.count({ where: { approved: true } }),
    db.booking.findMany({ select: { area: true, serviceName: true } }),
    db.review.aggregate({ _avg: { rating: true }, where: { approved: true } }),
  ]);

  const combos = getSeoCombos();
  const totalSeoPages = 1 + SEO_SERVICES.length + SEO_AREAS.length + combos.length + blogPosts + 4; // home + services + locations + combos + blog + legal

  // Schema coverage
  const schemas = [
    { type: "Organization", pages: 1, status: "active" },
    { type: "AutoWash (LocalBusiness)", pages: 1 + SEO_AREAS.length + combos.length, status: "active" },
    { type: "Service", pages: SEO_SERVICES.length + combos.length, status: "active" },
    { type: "FAQPage", pages: SEO_SERVICES.length + combos.length, status: "active" },
    { type: "BreadcrumbList", pages: 1 + SEO_SERVICES.length + SEO_AREAS.length + combos.length + blogPosts, status: "active" },
    { type: "Article", pages: blogPosts, status: "active" },
    { type: "Review", pages: 1, status: "active" },
  ];

  // Keyword rankings require Google Search Console API integration.
  // Returns an empty array until GSC is wired (do not fabricate positions/volumes).
  const keywords: { keyword: string; position: number; volume: number; trend: string }[] = [];

  // Page performance (top pages by booking volume)
  const pageStats: Record<string, number> = {};
  bookings.forEach((b) => {
    const key = b.area ? `${b.serviceName}-${b.area}` : b.serviceName;
    pageStats[key] = (pageStats[key] || 0) + 1;
  });
  const topPages = Object.entries(pageStats)
    .map(([page, bookings]) => ({ page, bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 10);

  return NextResponse.json({
    totalSeoPages,
    sitemapUrls: totalSeoPages,
    // Indexed-page count requires the Google Search Console URL Inspection API.
    // Returns null until wired (do not fabricate as a % of total).
    indexedEstimate: null,
    servicePages: SEO_SERVICES.length,
    locationPages: SEO_AREAS.length,
    comboPages: combos.length,
    blogPages: blogPosts,
    schemas,
    keywords,
    topPages,
    reviews,
    avgRating: ratingAgg._avg.rating ? Number(ratingAgg._avg.rating.toFixed(1)) : 0,
    hreflang: true,
    robotsTxt: true,
    canonical: true,
    ogTags: true,
  });
  } catch (err) {
    log("error", "Admin SEO dashboard failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to compute SEO dashboard" }, { status: 500 });
  }
}
