import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(500),
});

/** DELETE /api/admin/bookings/bulk — bulk delete bookings by ID. */
export async function DELETE(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = bulkDeleteSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { ids } = parsed.data;

    const result = await db.booking.deleteMany({
      where: { id: { in: ids } },
    });

    await audit({ actorId: session.uid, action: "BULK_BOOKING_DELETE", entity: "booking", metadata: { count: result.count, ids: ids.slice(0, 20) } });
    log("info", "Bulk booking delete", { adminId: session.uid, count: result.count });

    return NextResponse.json({ ok: true, deleted: result.count });
  } catch (err) {
    log("error", "Bulk booking delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to bulk delete bookings" }, { status: 500 });
  }
}
