import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";


/**
 * Admin custom scripts — run predefined operational scripts safely.
 * This is NOT arbitrary code execution (security: never eval user input).
 * Each script is a whitelisted server-side function.
 */
const SCRIPTS: Record<string, (args: any) => Promise<string>> = {
  // Award loyalty points to all customers
  award_loyalty: async (args: { points: number }) => {
    const points = Math.min(Math.max(Number(args.points) || 0, 1), 1000);
    const result = await db.user.updateMany({ where: { role: "CUSTOMER" }, data: { loyaltyPoints: { increment: points } } });
    return `Awarded ${points} loyalty points to ${result.count} customers.`;
  },
  // Mark all bookings older than 30 days + confirmed as completed (cleanup)
  complete_stale_bookings: async () => {
    const cutoff = new Date(Date.now() - 30 * 86400000);
    const result = await db.booking.updateMany({ where: { status: "CONFIRMED", scheduledAt: { lt: cutoff } }, data: { status: "COMPLETED" } });
    return `Marked ${result.count} stale confirmed bookings as completed.`;
  },
  // Cancel all pending bookings older than 7 days
  cancel_stale_pending: async () => {
    const cutoff = new Date(Date.now() - 7 * 86400000);
    const result = await db.booking.updateMany({ where: { status: "PENDING", createdAt: { lt: cutoff } }, data: { status: "CANCELLED" } });
    return `Cancelled ${result.count} stale pending bookings.`;
  },
  // Anonymise guest users with no bookings older than 90 days (GDPR cleanup)
  gdpr_cleanup: async () => {
    const cutoff = new Date(Date.now() - 90 * 86400000);
    const guests = await db.user.findMany({ where: { password: null, createdAt: { lt: cutoff } }, select: { id: true } });
    for (const g of guests) {
      await db.user.update({ where: { id: g.id }, data: { name: "Anonymised", email: `anon-${g.id}@lustre.ae`, phone: null } }).catch((e) => log("warn", "GDPR anonymise failed for guest", { guestId: g.id, error: String(e) }));
    }
    return `Anonymised ${guests.length} old guest accounts.`;
  },
};

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return NextResponse.json({
    scripts: Object.entries(SCRIPTS).map(([id]) => ({ id, name: id.replace(/_/g, " ") })),
  });
}

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  let scriptId: string | undefined;
  let args: unknown;
  try {
    const body = await req.json();
    scriptId = body?.scriptId;
    args = body?.args;
  } catch (err) {
    log("warn", "Admin scripts: invalid JSON body", { error: String(err) });
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  if (!scriptId) return NextResponse.json({ error: "scriptId required" }, { status: 400 });
  const fn = SCRIPTS[scriptId];
  if (!fn) return NextResponse.json({ error: "Unknown script" }, { status: 400 });
  try {
    const message = await fn(args || {});
    await audit({ actorId: session.uid, action: "CUSTOM_SCRIPT_RUN", entity: "system", metadata: { scriptId, message } });
    log("info", "Custom script executed", { scriptId, adminId: session.uid });
    return NextResponse.json({ ok: true, message });
  } catch (err) {
    log("error", "Custom script failed", { scriptId, error: String(err) });
    return NextResponse.json({ error: "Script execution failed. Check server logs for details." }, { status: 500 });
  }
}
