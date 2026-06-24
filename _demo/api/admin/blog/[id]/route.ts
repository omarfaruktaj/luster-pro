import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
  excerpt: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
  coverImage: z.string().url().optional().or(z.literal("")),
  authorName: z.string().optional(),
  published: z.boolean().optional(),
});

/** GET /api/admin/blog/[id] — fetch a single post with full content for editing. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const post = await db.blogPost.findUnique({ where: { id } });
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    return NextResponse.json({ post });
  } catch (err) {
    log("error", "Admin blog GET failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch post" }, { status: 500 });
  }
}

/** PATCH /api/admin/blog/[id] — update a blog post. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const existing = await db.blogPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    // If slug is changing, check uniqueness
    if (parsed.data.slug && parsed.data.slug !== existing.slug) {
      const conflict = await db.blogPost.findUnique({ where: { slug: parsed.data.slug } });
      if (conflict) return NextResponse.json({ error: "Slug already in use" }, { status: 409 });
    }

    const post = await db.blogPost.update({ where: { id }, data: parsed.data });
    await audit({ actorId: session.uid, action: "BLOG_POST_UPDATED", entity: "blog", entityId: id, metadata: parsed.data });
    return NextResponse.json({ post });
  } catch (err) {
    log("error", "Admin blog PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}

/** DELETE /api/admin/blog/[id] — permanently delete a blog post. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const existing = await db.blogPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    await db.blogPost.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "BLOG_POST_DELETED", entity: "blog", entityId: id, metadata: { slug: existing.slug } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin blog DELETE failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}
