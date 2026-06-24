import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/** GET /api/admin/reviews — list all reviews (including unapproved) for moderation. */
export async function GET() {
  try {
    await requireAdmin();
    const reviews = await db.review.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ reviews });
  } catch (err) {
    log("error", "Admin reviews list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

/** POST /api/admin/reviews — create a review (e.g. import from Google). */
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const schema = z.object({
      authorName: z.string().min(1),
      authorRole: z.string().optional(),
      rating: z.number().int().min(1).max(5),
      comment: z.string().min(1),
      source: z.string().default("INTERNAL"),
      area: z.string().optional(),
      approved: z.boolean().default(true),
    });
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

    const review = await db.review.create({ data: parsed.data });
    await audit({ action: "REVIEW_CREATED", entity: "review", entityId: review.id });
    return NextResponse.json({ review }, { status: 201 });
  } catch (err) {
    log("error", "Admin review create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create review" }, { status: 500 });
  }
}
