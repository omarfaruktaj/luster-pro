import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * GET /api/admin/bookings/calendar?date=YYYY-MM-DD
 * Returns all bookings for the 7-day window starting at `date`.
 * Used by the admin calendar view.
 */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const dateStr = searchParams.get("date");
    const date = dateStr ? new Date(dateStr) : new Date();
    date.setHours(0, 0, 0, 0);

    // 7-day window
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 7);

    const bookings = await db.booking.findMany({
      where: {
        scheduledAt: { gte: date, lt: endDate },
        status: { in: ["CONFIRMED", "IN_PROGRESS", "PENDING"] },
      },
      orderBy: { scheduledAt: "asc" },
      include: { customer: { select: { name: true, phone: true } } },
    });

    return NextResponse.json({ bookings, startDate: date.toISOString(), endDate: endDate.toISOString() });
  } catch (err) {
    log("error", "Calendar fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch calendar" }, { status: 500 });
  }
}
