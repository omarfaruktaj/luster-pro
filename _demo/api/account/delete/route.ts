import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { clearSessionCookie } from "@/lib/server/auth";


export async function DELETE() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // Atomic transaction: all deletes succeed or none do. Prevents the
    // half-deleted state that occurred with sequential non-transactional calls.
    await db.$transaction([
      db.savedAddress.deleteMany({ where: { ownerId: session.uid } }),
      db.vehicle.deleteMany({ where: { ownerId: session.uid } }),
      db.subscription.deleteMany({ where: { customerId: session.uid } }),
      db.supportTicket.deleteMany({ where: { customerId: session.uid } }),
      // Nullify booking FKs — keep anonymised booking records for financial reporting.
      db.booking.updateMany({ where: { customerId: session.uid }, data: { customerId: null } }),
      db.lead.updateMany({ where: { customerId: session.uid }, data: { customerId: null } }),
      db.user.delete({ where: { id: session.uid } }),
    ]);
    await audit({ actorId: session.uid, action: "ACCOUNT_DELETED", entity: "user", entityId: session.uid });
    log("info", "User account deleted (GDPR)", { userId: session.uid });
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Account deletion failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete account" }, { status: 500 });
  }
}
