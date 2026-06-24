import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/** GET /api/admin/blog — list ALL posts (including unpublished) for management. */
export async function GET() {
  try {
    await requireAdmin();
    const posts = await db.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      select: { id: true, slug: true, title: true, excerpt: true, category: true, tags: true, coverImage: true, authorName: true, published: true, publishedAt: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ posts });
  } catch (err) {
    log("error", "Admin blog list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  category: z.string().default("Guides"),
  tags: z.string().default(""),
  coverImage: z.string().url().optional().or(z.literal("")),
  authorName: z.string().default("Lustre Team"),
  published: z.boolean().default(true),
});

/** POST /api/admin/blog — create a new blog post. */
export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

    // Check slug uniqueness
    const existing = await db.blogPost.findUnique({ where: { slug: parsed.data.slug } });
    if (existing) return NextResponse.json({ error: "Slug already in use" }, { status: 409 });

    const post = await db.blogPost.create({ data: parsed.data });
    await audit({ actorId: session.uid, action: "BLOG_POST_CREATED", entity: "blog", entityId: post.id, metadata: { slug: post.slug } });
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    log("error", "Admin blog create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
