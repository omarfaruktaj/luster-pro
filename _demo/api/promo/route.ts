import { NextRequest, NextResponse } from "next/server";
import { log } from "@/lib/server/logger";
import { db } from "@/lib/server/db";
import { z } from "zod";


const promoSchema = z.object({
  code: z.string().min(1).max(40),
  total: z.number().min(0).max(100000),
});

/**
 * Preview a promo code discount.
 *
 * Reads from the DB PromoCode table (admin-managed). The final discount is
 * re-computed server-side in /api/bookings to prevent client-side tampering.
 */
export async function POST(req: NextRequest) {
  try {
    const parsed = promoSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { code, total } = parsed.data;
    const normalizedCode = code.toUpperCase();

    // Look up in the DB (admin-managed promo codes)
    const promo = await db.promoCode.findUnique({
      where: { code: normalizedCode },
    });

    if (!promo) {
      return NextResponse.json({ error: "Invalid promo code" }, { status: 404 });
    }

    // Check active + expiry + usage limit
    if (!promo.active) {
      return NextResponse.json({ error: "This promo code is no longer active" }, { status: 410 });
    }
    if (promo.expiresAt && promo.expiresAt < new Date()) {
      return NextResponse.json({ error: "This promo code has expired" }, { status: 410 });
    }
    if (promo.uses >= promo.maxUses) {
      return NextResponse.json({ error: "This promo code has reached its usage limit" }, { status: 410 });
    }
    if (total < promo.minSubtotal) {
      return NextResponse.json({ error: `Minimum subtotal AED ${promo.minSubtotal} required` }, { status: 400 });
    }

    const discountAmount = promo.type === "percent"
      ? Math.round(total * (promo.value / 100))
      : Math.min(promo.value, total);

    log("info", "Promo code validated", { code: normalizedCode, discount: discountAmount });

    return NextResponse.json({
      valid: true,
      code: normalizedCode,
      label: promo.description || `${promo.type === "percent" ? promo.value + "% off" : "AED " + promo.value + " off"}`,
      type: promo.type,
      discountValue: promo.value,
      discountAmount,
      newTotal: Math.max(0, total - discountAmount),
    });
  } catch (err) {
    log("error", "Promo validation failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to validate promo code" }, { status: 500 });
  }
}
