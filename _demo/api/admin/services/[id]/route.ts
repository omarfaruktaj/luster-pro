import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Manage a single service.
 * PATCH  — update fields
 * DELETE — remove service
 */
const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().min(1).max(1000).optional(),
  basePrice: z.number().min(0).max(10000).optional(),
  durationMin: z.number().int().min(5).max(600).optional(),
  category: z.enum(["WASH", "DETAIL", "COATING", "ADDON"]).optional(),
  icon: z.string().max(40).optional(),
  popular: z.boolean().optional(),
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
    if (body.description !== undefined) data.description = body.description;
    if (body.basePrice !== undefined) data.basePrice = body.basePrice;
    if (body.durationMin !== undefined) data.durationMin = body.durationMin;
    if (body.category !== undefined) data.category = body.category;
    if (body.icon !== undefined) data.icon = body.icon || null;
    if (body.popular !== undefined) data.popular = body.popular;

    const service = await db.service.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "SERVICE_UPDATED", entity: "service", entityId: id, metadata: data });
    return NextResponse.json({ service });
  } catch (err) {
    log("error", "Service update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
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
    await db.service.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "SERVICE_DELETED", entity: "service", entityId: id });
    log("info", "Service deleted", { serviceId: id, adminId: session.uid });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Service delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
