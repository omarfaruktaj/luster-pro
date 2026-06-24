import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const patchSchema = z.object({
  status: z.enum(["PROSPECT", "NEGOTIATING", "ACTIVE", "EXPIRED"]).optional(),
  companyName: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  vehicleCount: z.number().int().positive().optional(),
  serviceFrequency: z.enum(["WEEKLY", "BIWEEKLY", "MONTHLY"]).optional(),
  monthlyValue: z.number().nonnegative().optional(),
});

/** PATCH /api/admin/fleet/[id] — update fleet contract (status, details). */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const existing = await db.fleetContract.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Contract not found" }, { status: 404 });

    const contract = await db.fleetContract.update({ where: { id }, data: parsed.data });
    await audit({ actorId: session.uid, action: "FLEET_CONTRACT_UPDATED", entity: "fleet", entityId: id, metadata: parsed.data });
    return NextResponse.json({ contract });
  } catch (err) {
    log("error", "Admin fleet PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update fleet contract" }, { status: 500 });
  }
}

/** DELETE /api/admin/fleet/[id] — delete a fleet contract. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const existing = await db.fleetContract.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Contract not found" }, { status: 404 });

    await db.fleetContract.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "FLEET_CONTRACT_DELETED", entity: "fleet", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin fleet DELETE failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete fleet contract" }, { status: 500 });
  }
}
