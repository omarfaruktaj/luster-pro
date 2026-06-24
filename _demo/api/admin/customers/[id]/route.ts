import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const patchSchema = z.object({
  role: z.enum(["CUSTOMER", "ADMIN", "FLEET_MANAGER"]).optional(),
  status: z.enum(["ACTIVE", "SUSPENDED", "BANNED"]).optional(),
  loyaltyPoints: z.number().int().min(0).optional(),
  name: z.string().optional(),
  phone: z.string().optional(),
});

/** GET /api/admin/customers/[id] — fetch a single user with full details + activity. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const [user, bookings, vehicles, subscriptions, tickets, addresses, leads, auditLogs] = await Promise.all([
      db.user.findUnique({
        where: { id },
        select: { id: true, name: true, email: true, phone: true, role: true, status: true, loyaltyPoints: true, loyaltyCreditAED: true, referralCode: true, twoFactorEnabled: true, createdAt: true, updatedAt: true },
      }),
      db.booking.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
      db.vehicle.findMany({ where: { ownerId: id } }),
      db.subscription.findMany({ where: { customerId: id } }),
      db.supportTicket.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" }, take: 10 }),
      db.savedAddress.findMany({ where: { ownerId: id } }),
      db.lead.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" }, take: 10 }),
      db.auditLog.findMany({ where: { actorId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
    ]);

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    return NextResponse.json({ user, bookings, vehicles, subscriptions, tickets, addresses, leads, auditLogs });
  } catch (err) {
    log("error", "Admin customer GET failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

/** PATCH /api/admin/customers/[id] — update user role/status/loyalty/profile. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Prevent self-demotion / self-suspension
    if (session.uid === id) {
      if (parsed.data.role && parsed.data.role !== "ADMIN") {
        return NextResponse.json({ error: "Cannot demote your own admin role" }, { status: 403 });
      }
      if (parsed.data.status && parsed.data.status !== "ACTIVE") {
        return NextResponse.json({ error: "Cannot suspend or ban your own account" }, { status: 403 });
      }
    }

    const user = await db.user.update({
      where: { id },
      data: parsed.data,
      select: { id: true, name: true, email: true, role: true, status: true, loyaltyPoints: true, phone: true },
    });
    await audit({ actorId: session.uid, action: "USER_UPDATED", entity: "user", entityId: id, metadata: parsed.data });
    return NextResponse.json({ user });
  } catch (err) {
    log("error", "Admin customer PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}

/** DELETE /api/admin/customers/[id] — GDPR anonymize a user (retain bookings for audit). */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const existing = await db.user.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Prevent self-deletion
    if (session.uid === id) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 403 });
    }

    // GDPR anonymisation: keep the row (for booking/audit FK integrity) but scrub PII
    await db.user.update({
      where: { id },
      data: {
        name: "Anonymised",
        email: `anon-${id}@lustre.ae`,
        phone: null,
        password: null,
        referralCode: null,
        status: "BANNED",
      },
    });
    await audit({ actorId: session.uid, action: "USER_ANONYMISED", entity: "user", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin customer DELETE failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to anonymise user" }, { status: 500 });
  }
}
