import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { updateBookingStatusSchema } from "@/lib/server/validation";
import { parsePagination, paginate } from "@/lib/server/pagination";
import { z } from "zod";


export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q");
    const page = parsePagination(searchParams);

    // Build the where clause with server-side search (no more JS filtering).
    const where = {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(q
        ? {
            OR: [
              { reference: { contains: q, mode: "insensitive" as const } },
              { serviceName: { contains: q, mode: "insensitive" as const } },
              { customer: { name: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    };

    const [bookings, total] = await Promise.all([
      db.booking.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page.skip,
        take: page.limit,
        include: { customer: { select: { name: true, phone: true } } },
      }),
      db.booking.count({ where }),
    ]);

    return NextResponse.json(paginate(bookings, total, page));
  } catch (err) {
    log("error", "Admin bookings list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = updateBookingStatusSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { id, status } = parsed.data;
    const booking = await db.booking.update({ where: { id }, data: { status } });
    await audit({ actorId: session.uid, action: "BOOKING_STATUS_CHANGED", entity: "booking", entityId: id, metadata: { reference: booking.reference, newStatus: status } });
    return NextResponse.json({ booking });
  } catch (err) {
    log("error", "Admin booking status update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}

// Bulk status update — POST with { ids: string[], status: BookingStatus }
const bulkStatusSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(500),
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
});

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = bulkStatusSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { ids, status } = parsed.data;

    const result = await db.booking.updateMany({
      where: { id: { in: ids } },
      data: { status },
    });

    await audit({ actorId: session.uid, action: "BULK_BOOKING_STATUS", entity: "booking", metadata: { count: result.count, status, ids: ids.slice(0, 20) } });
    log("info", "Bulk booking status update", { adminId: session.uid, count: result.count, status });

    return NextResponse.json({ ok: true, updated: result.count });
  } catch (err) {
    log("error", "Bulk booking status update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to bulk update bookings" }, { status: 500 });
  }
}
