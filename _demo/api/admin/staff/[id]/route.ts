import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Manage a single staff member.
 * PATCH  — update fields (name, phone, email, role, areas, status)
 * DELETE — remove staff member
 */
const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  phone: z.string().max(32).optional(),
  email: z.string().email().max(200).optional().or(z.literal("")),
  role: z.enum(["CREW", "LEAD", "MANAGER"]).optional(),
  areas: z.array(z.string()).optional(),
  status: z.enum(["ACTIVE", "OFF_DUTY", "TERMINATED"]).optional(),
  rating: z.number().min(0).max(5).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.phone !== undefined) data.phone = body.phone || null;
    if (body.email !== undefined) data.email = body.email || null;
    if (body.role !== undefined) data.role = body.role;
    if (body.areas !== undefined) data.areas = JSON.stringify(body.areas);
    if (body.status !== undefined) data.status = body.status;
    if (body.rating !== undefined) data.rating = body.rating;

    const staff = await db.staff.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "STAFF_UPDATED", entity: "staff", entityId: id, metadata: data });
    return NextResponse.json({ staff });
  } catch (err) {
    log("error", "Staff update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update staff member" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await db.staff.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "STAFF_DELETED", entity: "staff", entityId: id });
    log("info", "Staff member deleted", { staffId: id, adminId: session.uid });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Staff delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete staff member" }, { status: 500 });
  }
}
