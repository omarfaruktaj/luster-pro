import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/** GET /api/admin/leads/[id] — fetch a single lead with full details + customer. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const lead = await db.lead.findUnique({
      where: { id },
      include: { customer: { select: { id: true, name: true, email: true, phone: true } } },
    });
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    return NextResponse.json({ lead });
  } catch (err) {
    log("error", "Admin lead detail failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch lead" }, { status: 500 });
  }
}

const patchSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "NEGOTIATING", "WON", "LOST"]).optional(),
  score: z.number().int().min(0).max(100).optional(),
  followUpAt: z.string().optional().nullable(),
  note: z.string().max(2000).optional(),
});

/** PATCH /api/admin/leads/[id] — update lead status, score, follow-up, or add a note. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;

    const existing = await db.lead.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    const data: Record<string, unknown> = {};
    if (body.status) data.status = body.status;
    if (body.score !== undefined) data.score = body.score;
    if (body.followUpAt !== undefined) data.followUpAt = body.followUpAt ? new Date(body.followUpAt) : null;

    // Add note to the notes JSON array
    if (body.note) {
      const notes = JSON.parse(existing.notes || "[]") as Array<{ text: string; authorId: string; createdAt: string }>;
      notes.push({ text: body.note, authorId: session.uid, createdAt: new Date().toISOString() });
      data.notes = JSON.stringify(notes);
    }

    const lead = await db.lead.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "LEAD_UPDATED", entity: "lead", entityId: id, metadata: { ...body, note: body.note ? "added" : undefined } });
    return NextResponse.json({ lead });
  } catch (err) {
    log("error", "Admin lead PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

/** DELETE /api/admin/leads/[id] — permanently delete a lead. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    await db.lead.delete({ where: { id } });
    await audit({ actorId: session.uid, action: "LEAD_DELETED", entity: "lead", entityId: id });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Admin lead DELETE failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
