import { NextRequest, NextResponse } from "next/server";
import { verifyWebhook } from "@/lib/server/payment";
import { db } from "@/lib/server/db";
import { log } from "@/lib/server/logger";


/**
 * Stripe webhook — handles payment_intent.succeeded + payment_intent.payment_failed.
 *
 * Security:
 *  - Mock mode (unsigned webhooks) is ONLY permitted when NODE_ENV !== "production"
 *    AND STRIPE_SECRET_KEY is explicitly the dev sentinel "sk_test_mock".
 *    In production this always requires a valid Stripe signature.
 *  - Real Stripe events are deduplicated by event id (WebhookEvent table) to
 *    prevent replay within Stripe's 5-min tolerance window.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("stripe-signature") || "";

    const event = await verifyWebhook(rawBody, signature);

    // ---- Mock mode (dev only) ----
    if (!event) {
      const stripeKey = process.env.STRIPE_SECRET_KEY;
      const isMockAllowed =
        process.env.NODE_ENV !== "production" &&
        stripeKey === "sk_test_mock";

      if (!isMockAllowed) {
        log("error", "Webhook received without valid Stripe signature — rejected", {
          hasKey: !!stripeKey,
          nodeEnv: process.env.NODE_ENV,
        });
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
      try {
        const mock = JSON.parse(rawBody);
        if (mock.type === "payment_succeeded" && mock.reference) {
          await db.booking.updateMany({
            where: { reference: String(mock.reference) },
            data: { paymentStatus: "PAID" },
          });
          log("info", "Mock payment webhook processed (dev only)", { reference: mock.reference });
          return NextResponse.json({ received: true });
        }
        return NextResponse.json({ received: true, note: "mock mode (dev)" });
      } catch {
        return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
      }
    }

    // ---- Real Stripe event — idempotency guard ----
    // Deduplicate by Stripe event id to prevent replay attacks within the
    // signature tolerance window.
    const existing = await db.webhookEvent.findUnique({ where: { eventId: event.id } }).catch(() => null);
    if (existing) {
      log("info", "Duplicate Stripe event ignored (idempotency)", { eventId: event.id });
      return NextResponse.json({ received: true, duplicate: true });
    }

    switch (event.type) {
      case "payment_intent.succeeded": {
        const pi = event.data.object;
        const reference = pi.metadata?.booking_reference;
        if (reference) {
          // Flip BOTH paymentStatus AND status so the booking moves from
          // PENDING → CONFIRMED when payment succeeds. Without this, bookings
          // stay PENDING forever after successful payment.
          await db.booking.updateMany({
            where: { reference },
            data: {
              paymentStatus: "PAID",
              paymentIntentId: pi.id,
              status: "CONFIRMED",
            },
          });
          log("info", "Stripe payment succeeded — booking confirmed", { reference, intentId: pi.id });
        }
        break;
      }
      case "payment_intent.payment_failed": {
        const pi = event.data.object;
        const reference = pi.metadata?.booking_reference;
        if (reference) {
          await db.booking.updateMany({
            where: { reference },
            data: { paymentStatus: "FAILED" },
          });
          log("warn", "Stripe payment failed", { reference, intentId: pi.id });
        }
        break;
      }
    }

    // Record the event AFTER successful processing so a mid-handler crash
    // allows a retry from Stripe.
    await db.webhookEvent.create({
      data: { provider: "stripe", eventId: event.id, type: event.type },
    }).catch((e) => log("warn", "Failed to record webhook event id", { eventId: event.id, error: String(e) }));

    return NextResponse.json({ received: true });
  } catch (err) {
    log("error", "Webhook processing failed", { error: String(err) });
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}
