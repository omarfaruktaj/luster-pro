import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Promo code management.
 * GET  — list all promo codes
 * POST — create a new promo code
 */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const promos = await db.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ promos });
  } catch (err) {
    log("error", "Admin promos list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch promo codes" }, { status: 500 });
  }
}

const createSchema = z.object({
  code: z.string().min(3).max(40).regex(/^[A-Z0-9-]+$/, "Code must be uppercase, alphanumeric, hyphens only"),
  description: z.string().max(200).optional(),
  type: z.enum(["percent", "fixed"]),
  value: z.number().min(0).max(10000),
  maxUses: z.number().int().min(1).max(1000000).default(1000),
  minSubtotal: z.number().min(0).default(0),
  active: z.boolean().default(true),
  expiresAt: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    const promo = await db.promoCode.create({
      data: {
        code: body.code,
        description: body.description || null,
        type: body.type,
        value: body.value,
        maxUses: body.maxUses,
        minSubtotal: body.minSubtotal,
        active: body.active,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
      },
    });
    await audit({ actorId: session.uid, action: "PROMO_CREATED", entity: "promo", entityId: promo.id, metadata: { code: body.code, type: body.type, value: body.value } });
    log("info", "Promo code created", { promoId: promo.id, code: body.code, adminId: session.uid });
    return NextResponse.json({ promo }, { status: 201 });
  } catch (err) {
    log("error", "Promo create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create promo code (code may already exist)" }, { status: 500 });
  }
}
