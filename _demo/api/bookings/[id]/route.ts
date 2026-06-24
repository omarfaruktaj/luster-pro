import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";


/** GET /api/bookings/[id] — fetch a single booking (owner or admin only). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;

    const booking = await db.booking.findUnique({ where: { id } });
    if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Ownership check (or admin)
    if (booking.customerId !== session.uid && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch (err) {
    log("error", "Booking GET failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

const patchSchema = z.object({
  action: z.enum(["reschedule", "cancel"]),
  scheduledAt: z.string().datetime().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const booking = await db.booking.findUnique({ where: { id } });
    if (!booking || booking.customerId !== session.uid) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (parsed.data.action === "cancel") {
      // Cancellation policy: free up to 4h before
      const diff = +new Date(booking.scheduledAt) - Date.now();
      if (diff < 4 * 3600_000 && booking.paymentStatus === "PAID") {
        // Late cancellation — flag for review (refund workflow)
        await db.booking.update({ where: { id }, data: { status: "CANCELLED", notes: (booking.notes || "") + " | Late cancel — refund review" } });
        await audit({ actorId: session.uid, action: "BOOKING_CANCELLED_LATE", entity: "booking", entityId: id, metadata: { reference: booking.reference } });
      } else {
        await db.booking.update({ where: { id }, data: { status: "CANCELLED" } });
        await audit({ actorId: session.uid, action: "BOOKING_CANCELLED", entity: "booking", entityId: id, metadata: { reference: booking.reference } });
      }
      return NextResponse.json({ ok: true, status: "CANCELLED" });
    }

    if (parsed.data.action === "reschedule" && parsed.data.scheduledAt) {
      const newDate = new Date(parsed.data.scheduledAt);
      // Conflict check for the new slot
      const windowStart = new Date(newDate.getTime() - 30 * 60 * 1000);
      const windowEnd = new Date(newDate.getTime() + 30 * 60 * 1000);
      const conflicts = await db.booking.count({
        where: {
          area: booking.area || "unknown",
          scheduledAt: { gte: windowStart, lte: windowEnd },
          status: { in: ["CONFIRMED", "IN_PROGRESS"] },
          id: { not: id },
        },
      });
      if (conflicts >= 3) {
        return NextResponse.json({ error: "That time slot is fully booked." }, { status: 409 });
      }
      await db.booking.update({ where: { id }, data: { scheduledAt: newDate } });
      await audit({ actorId: session.uid, action: "BOOKING_RESCHEDULED", entity: "booking", entityId: id, metadata: { reference: booking.reference, newDate: newDate.toISOString() } });
      return NextResponse.json({ ok: true, scheduledAt: newDate.toISOString() });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    log("error", "Booking PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}
