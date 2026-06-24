import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Manage a single promo code.
 * PATCH  — update fields
 * DELETE — remove promo code
 */
const updateSchema = z.object({
  description: z.string().max(200).optional(),
  type: z.enum(["percent", "fixed"]).optional(),
  value: z.number().min(0).max(10000).optional(),
  maxUses: z.number().int().min(1).max(1000000).optional(),
  minSubtotal: z.number().min(0).optional(),
  active: z.boolean().optional(),
  expiresAt: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    const data: Record<string, unknown> = {};
    if (body.description !== undefined) data.description = body.description || null;
    if (body.type !== undefined) data.type = body.type;
    if (body.value !== undefined) data.value = body.value;
    if (body.maxUses !== undefined) data.maxUses = body.maxUses;
    if (body.minSubtotal !== undefined) data.minSubtotal = body.minSubtotal;
    if (body.active !== undefined) data.active = body.active;
    if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    const promo = await db.promoCode.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "PROMO_UPDATED", entity: "promo", entityId: id, metadata: data });
    return NextResponse.json({ promo });
  } catch (err) {
    log("error", "Promo update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update promo code" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await db.promoCode.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "PROMO_DELETED", entity: "promo", entityId: id });
    log("info", "Promo code deleted", { promoId: id, adminId: session.uid });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Promo delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete promo code" }, { status: 500 });
  }
}
