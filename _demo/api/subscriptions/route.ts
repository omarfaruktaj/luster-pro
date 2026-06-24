import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { createSubscription } from "@/lib/server/payment";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const PLAN_LIMITS: Record<string, number> = { SILVER: 4, GOLD: 8, PLATINUM: -1 };
const PLAN_PRICES: Record<string, number> = { SILVER: 149, GOLD: 269, PLATINUM: 499 };

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const subscription = await db.subscription.findFirst({
      where: { customerId: session.uid, status: { in: ["ACTIVE", "PAUSED"] } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ subscription });
  } catch (err) {
    log("error", "Subscription fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch subscription" }, { status: 500 });
  }
}

const schema = z.object({
  plan: z.enum(["SILVER", "GOLD", "PLATINUM"]),
  action: z.enum(["create", "change"]).default("create"),
});

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await getSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { plan } = parsed.data;
    const limit = PLAN_LIMITS[plan];
    const price = PLAN_PRICES[plan];

    // Cancel any existing active/paused subscription
    await db.subscription.updateMany({
      where: { customerId: session.uid, status: { in: ["ACTIVE", "PAUSED"] } },
      data: { status: "CANCELLED" },
    });

    // Create the Stripe subscription (returns mock in dev mode).
    // In production, this charges the customer's saved payment method.
    let stripeSubId: string | null = null;
    try {
      const stripeSub = await createSubscription({
        customerId: session.uid,
        priceId: `price_${plan.toLowerCase()}`,
        planName: plan,
      });
      stripeSubId = stripeSub.subscriptionId;
    } catch (e) {
      log("warn", "Stripe subscription creation failed (DB sub created anyway)", { userId: session.uid, plan, error: String(e) });
    }

    const sub = await db.subscription.create({
      data: {
        customerId: session.uid,
        plan,
        status: "ACTIVE",
        washesLimit: limit,
        washesUsed: 0,
        pricePerMonth: price,
        nextBilling: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      },
    });

    await audit({ actorId: session.uid, action: "SUBSCRIPTION_CREATED", entity: "subscription", entityId: sub.id, metadata: { plan, price, stripeSubId } });
    log("info", "Subscription created", { userId: session.uid, plan, stripeSubId });

    return NextResponse.json({ subscription: sub });
  } catch (err) {
    log("error", "Subscription create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create subscription" }, { status: 500 });
  }
}
