import { NextRequest, NextResponse } from "next/server";
import { createPaymentIntent } from "@/lib/server/payment";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { createPaymentSchema } from "@/lib/server/validation";
import { db } from "@/lib/server/db";


/**
 * Create a Stripe PaymentIntent for a booking.
 *
 * Security:
 *  - Requires an authenticated session.
 *  - The booking reference + amount are NEVER trusted from the client.
 *    We look the booking up by id, verify ownership, and use the
 *    server-stored `total` as the intent amount.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = createPaymentSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { bookingId } = parsed.data;

    const booking = await db.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    // Ownership: customer may only pay for their own booking.
    const isAdmin = session.role === "ADMIN";
    if (!isAdmin && booking.customerId !== session.uid) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Already paid — return the existing intent if we have one.
    if (booking.paymentStatus === "PAID") {
      return NextResponse.json({ ok: true, alreadyPaid: true, reference: booking.reference });
    }

    const intent = await createPaymentIntent(booking.total, booking.reference);

    // Persist the intent id so the refund flow can use it later.
    if (intent.id && intent.id.startsWith("pi_")) {
      await db.booking.update({
        where: { id: bookingId },
        data: { paymentIntentId: intent.id },
      }).catch((e) => log("warn", "Failed to persist paymentIntentId", { bookingId, error: String(e) }));
    }

    log("info", "Payment intent created", {
      intentId: intent.id,
      amount: booking.total,
      reference: booking.reference,
      userId: session.uid,
    });

    return NextResponse.json({ intent, reference: booking.reference, amount: booking.total });
  } catch (err) {
    log("error", "Payment intent failed", { error: String(err) });
    return NextResponse.json({ error: "Payment setup failed" }, { status: 500 });
  }
}
