import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { log } from "@/lib/server/logger";


export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const posts = await db.blogPost.findMany({
      where: { published: true, ...(category && category !== "All" ? { category } : {}) },
      orderBy: { publishedAt: "desc" },
      take: 50,
      select: { id: true, slug: true, title: true, excerpt: true, category: true, tags: true, coverImage: true, authorName: true, publishedAt: true },
    });
    return NextResponse.json({ posts });
  } catch (err) {
    log("error", "Blog posts fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch blog posts" }, { status: 500 });
  }
}
