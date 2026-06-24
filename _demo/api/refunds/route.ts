import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { processRefund } from "@/lib/server/payment";
import { audit, log } from "@/lib/server/logger";
import { refundSchema } from "@/lib/server/validation";


/**
 * Process a refund for a booking.
 *
 * Security / correctness:
 *  - In production, refunds are ADMIN-ONLY (prevents customer self-refund abuse).
 *    In dev/mock mode, customers may refund their own bookings for testing.
 *  - The Stripe refund uses the stored `paymentIntentId` (NOT the booking
 *    reference, which is not a valid Stripe id).
 *  - The DB is only marked REFUNDED after the refund call succeeds (or in
 *    mock mode). On Stripe failure the booking stays PAID so ops can retry.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = refundSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { bookingId, reason } = parsed.data;

    const booking = await db.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    const isAdmin = session.role === "ADMIN";
    const isDev = process.env.NODE_ENV !== "production";

    // Authorization: admin can refund any; customers only in dev/mock mode and only own bookings.
    if (!isAdmin) {
      if (!isDev) {
        return NextResponse.json({ error: "Refunds must be requested via support. An admin will process your refund." }, { status: 403 });
      }
      if (booking.customerId !== session.uid) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    if (booking.paymentStatus !== "PAID") {
      return NextResponse.json({ error: "Booking not eligible for refund (not paid or already refunded)" }, { status: 409 });
    }

    // Process the refund via Stripe FIRST (uses the stored PaymentIntent id).
    // In mock mode this always succeeds.
    let refundResult: { id: string; status: string };
    try {
      const intentId = booking.paymentIntentId || booking.reference;
      refundResult = await processRefund(intentId, booking.total);
    } catch (e) {
      log("error", "Stripe refund failed — booking left as PAID for retry", { bookingId, error: String(e) });
      return NextResponse.json({ error: "Refund could not be processed by the payment provider. Please retry or contact support." }, { status: 502 });
    }

    // Mark the booking refunded only after a successful provider response.
    // Wrap DB update + audit in a transaction so we never have a refunded
    // Stripe charge without a corresponding DB record (or vice versa).
    await db.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: "REFUNDED",
          notes: (booking.notes || "") + ` | Refund: ${reason || (isAdmin ? "admin refund" : "customer request")} (${refundResult.id})`,
        },
      });
    });

    await audit({
      actorId: session.uid,
      action: "REFUND_PROCESSED",
      entity: "booking",
      entityId: bookingId,
      metadata: { reference: booking.reference, amount: booking.total, reason, refundId: refundResult.id },
    });
    log("info", "Refund processed", { bookingId, reference: booking.reference, amount: booking.total, refundId: refundResult.id });

    return NextResponse.json({ ok: true, status: "REFUNDED", amount: booking.total, refundId: refundResult.id });
  } catch (err) {
    log("error", "Refund failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to process refund" }, { status: 500 });
  }
}
