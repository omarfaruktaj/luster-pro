import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Manage a single support ticket.
 * GET   — fetch ticket + all messages (threaded view)
 * PATCH — update ticket status/priority
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const ticket = await db.supportTicket.findUnique({
      where: { id },
      include: {
        customer: { select: { name: true, email: true, phone: true } },
      },
    });
    if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const messages = await db.supportMessage.findMany({
      where: { ticketId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ ticket, messages });
  } catch (err) {
    log("error", "Admin support ticket fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch ticket" }, { status: 500 });
  }
}

const updateSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]).optional(),
  priority: z.enum(["NORMAL", "HIGH", "URGENT"]).optional(),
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
    const data: Record<string, string> = {};
    if (parsed.data.status) data.status = parsed.data.status;
    if (parsed.data.priority) data.priority = parsed.data.priority;

    const ticket = await db.supportTicket.update({ where: { id }, data });
    await audit({ actorId: session.uid, action: "SUPPORT_TICKET_UPDATED", entity: "ticket", entityId: id, metadata: data });
    return NextResponse.json({ ticket });
  } catch (err) {
    log("error", "Admin support ticket update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
