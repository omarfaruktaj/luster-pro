import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const [user, vehicles, bookings, subscriptions, tickets, addresses] = await Promise.all([
      db.user.findUnique({ where: { id: session.uid }, select: { id: true, name: true, email: true, phone: true, role: true, loyaltyPoints: true, referralCode: true, createdAt: true } }),
      db.vehicle.findMany({ where: { ownerId: session.uid } }),
      db.booking.findMany({ where: { customerId: session.uid } }),
      db.subscription.findMany({ where: { customerId: session.uid } }),
      db.supportTicket.findMany({ where: { customerId: session.uid } }),
      db.savedAddress.findMany({ where: { ownerId: session.uid } }),
    ]);
    await audit({ actorId: session.uid, action: "DATA_EXPORT", entity: "user", entityId: session.uid });
    return NextResponse.json({ user, vehicles, bookings, subscriptions, tickets, addresses, exportedAt: new Date().toISOString() });
  } catch (err) {
    log("error", "Account data export failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to export account data" }, { status: 500 });
  }
}
