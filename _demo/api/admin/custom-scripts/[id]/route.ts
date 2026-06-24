import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";


const updateSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(["gtm", "ga4", "meta-pixel", "tiktok-pixel", "linkedin", "clarity", "hotjar", "custom"]).optional(),
  position: z.enum(["head", "body-start", "body-end"]).optional(),
  code: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
  notes: z.string().optional().nullable(),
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
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    const script = await db.customScript.update({ where: { id }, data: parsed.data });
    await audit({ actorId: session.uid, action: "CUSTOM_SCRIPT_UPDATED", entity: "custom-script", entityId: id, metadata: { name: script.name, changes: Object.keys(parsed.data) } });
    return NextResponse.json({ script });
  } catch (err) {
    log("error", "Admin custom-script update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update script" }, { status: 500 });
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
    const script = await db.customScript.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "CUSTOM_SCRIPT_DELETED", entity: "custom-script", entityId: id, metadata: { name: script.name } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin custom-script delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete script" }, { status: 500 });
  }
}
