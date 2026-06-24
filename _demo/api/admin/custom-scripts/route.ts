import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";


const scriptSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["gtm", "ga4", "meta-pixel", "tiktok-pixel", "linkedin", "clarity", "hotjar", "custom"]).default("custom"),
  position: z.enum(["head", "body-start", "body-end"]).default("head"),
  code: z.string().min(1),
  enabled: z.boolean().default(true),
  notes: z.string().optional(),
});

/** Admin: list all custom scripts. */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const scripts = await db.customScript.findMany({ where: { type: { not: "setting" } }, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ scripts });
  } catch (err) {
    log("error", "Admin custom-scripts list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch scripts" }, { status: 500 });
  }
}

/** Admin: create a custom script. */
export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const body = await req.json();
    const parsed = scriptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const script = await db.customScript.create({
      data: { ...parsed.data, createdBy: session.uid },
    });
    await audit({ actorId: session.uid, action: "CUSTOM_SCRIPT_ADDED", entity: "custom-script", entityId: script.id, metadata: { name: script.name, type: script.type, position: script.position } });
    return NextResponse.json({ script });
  } catch (err) {
    log("error", "Admin custom-script create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create script" }, { status: 500 });
  }
}
