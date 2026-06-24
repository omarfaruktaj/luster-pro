import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { redeemLoyaltySchema } from "@/lib/server/validation";

/** POST /api/loyalty/redeem — redeem loyalty points for a discount credit. */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = redeemLoyaltySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const pointsToRedeem = parsed.data.points;

    const user = await db.user.findUnique({ where: { id: session.uid }, select: { loyaltyPoints: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Atomic conditional update — prevents race condition on concurrent redeems.
    // Only decrements if the user still has enough points at update time.
    // Also credits the redeem value to loyaltyCreditAED for the next booking.
    const redeemValue = Math.floor(pointsToRedeem / 500) * 10;
    const result = await db.user.updateMany({
      where: { id: session.uid, loyaltyPoints: { gte: pointsToRedeem } },
      data: {
        loyaltyPoints: { decrement: pointsToRedeem },
        loyaltyCreditAED: { increment: redeemValue },
      },
    });

    if (result.count === 0) {
      return NextResponse.json({ error: "Insufficient points" }, { status: 400 });
    }

    await audit({ actorId: session.uid, action: "LOYALTY_REDEEMED", entity: "user", entityId: session.uid, metadata: { pointsRedeemed: pointsToRedeem, valueAED: redeemValue } });
    log("info", "Loyalty points redeemed", { userId: session.uid, points: pointsToRedeem, value: redeemValue });

    return NextResponse.json({ ok: true, redeemed: pointsToRedeem, valueAED: redeemValue });
  } catch (err) {
    log("error", "Loyalty redeem failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to redeem points" }, { status: 500 });
  }
}
