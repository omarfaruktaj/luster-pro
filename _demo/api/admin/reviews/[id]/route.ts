import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const patchSchema = z.object({
  approved: z.boolean().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().min(1).optional(),
});

/** PATCH /api/admin/reviews/[id] — approve/reject or edit a review. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const existing = await db.review.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Review not found" }, { status: 404 });

    const review = await db.review.update({ where: { id }, data: parsed.data });
    await audit({ actorId: session.uid, action: parsed.data.approved === false ? "REVIEW_REJECTED" : "REVIEW_UPDATED", entity: "review", entityId: id });
    return NextResponse.json({ review });
  } catch (err) {
    log("error", "Admin review PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update review" }, { status: 500 });
  }
}

/** DELETE /api/admin/reviews/[id] — permanently delete a review. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const existing = await db.review.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Review not found" }, { status: 404 });

    await db.review.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "REVIEW_DELETED", entity: "review", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin review DELETE failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete review" }, { status: 500 });
  }
}
