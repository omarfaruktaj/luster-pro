import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";

/**
 * GET /api/admin/bookings/[id] — fetch a single booking with full details.
 * Includes customer info, vehicle (if linked), and audit logs for this booking.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;

    const [booking, auditLogs] = await Promise.all([
      db.booking.findUnique({
        where: { id },
        include: {
          customer: { select: { id: true, name: true, email: true, phone: true, role: true, status: true, loyaltyPoints: true } },
        },
      }),
      db.auditLog.findMany({
        where: { entityId: id, entity: "booking" },
        orderBy: { createdAt: "desc" },
        take: 20,
      }),
    ]);

    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    return NextResponse.json({ booking, auditLogs });
  } catch (err) {
    log("error", "Admin booking detail failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}
