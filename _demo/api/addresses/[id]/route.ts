import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { addressSchema } from "@/lib/server/validation";


export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const addr = await db.savedAddress.findUnique({ where: { id } });
    if (!addr || addr.ownerId !== session.uid) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.savedAddress.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Address delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete address" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const parsed = addressSchema.partial().safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;

    // Verify ownership before mutating.
    const existing = await db.savedAddress.findUnique({ where: { id } });
    if (!existing || existing.ownerId !== session.uid) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // If promoting to default, demote every other address first.
    if (body.isDefault) {
      await db.savedAddress.updateMany({
        where: { ownerId: session.uid, id: { not: id } },
        data: { isDefault: false },
      });
    }

    const data: Record<string, unknown> = {};
    if (body.label !== undefined) data.label = body.label;
    if (body.address !== undefined) data.address = body.address;
    if (body.area !== undefined) data.area = body.area ?? null;
    if (body.lat !== undefined) data.lat = body.lat;
    if (body.lng !== undefined) data.lng = body.lng;
    if (body.isDefault !== undefined) data.isDefault = body.isDefault;

    const addr = await db.savedAddress.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "ADDRESS_UPDATED", entity: "address", entityId: id });
    return NextResponse.json({ address: addr });
  } catch (err) {
    log("error", "Address update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
  }
}
