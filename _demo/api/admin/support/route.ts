import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Admin support ticket management.
 * GET  — list all tickets (optional ?status= filter)
 * POST — reply to a ticket (creates a SupportMessage, updates ticket status)
 */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const tickets = await db.supportTicket.findMany({
      where: status && status !== "ALL" ? { status } : {},
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        customer: { select: { name: true, email: true, phone: true } },
      },
    });
    return NextResponse.json({ tickets });
  } catch (err) {
    log("error", "Admin support list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

const replySchema = z.object({
  ticketId: z.string().min(1),
  message: z.string().min(1).max(5000),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]).optional(),
});

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = replySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { ticketId, message, status } = parsed.data;

    const ticket = await db.supportTicket.findUnique({ where: { id: ticketId } });
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    // Create the staff reply message
    const msg = await db.supportMessage.create({
      data: { ticketId, author: "staff", message },
    });

    // Update ticket status (default to IN_PROGRESS if admin replies and doesn't set RESOLVED)
    const newStatus = status ?? (ticket.status === "OPEN" ? "IN_PROGRESS" : ticket.status);
    await db.supportTicket.update({
      where: { id: ticketId },
      data: { status: newStatus },
    });

    await audit({ actorId: session.uid, action: "SUPPORT_REPLY_SENT", entity: "ticket", entityId: ticketId, metadata: { messageId: msg.id, newStatus } });
    log("info", "Admin replied to support ticket", { ticketId, adminId: session.uid });

    return NextResponse.json({ ok: true, message: msg, ticketStatus: newStatus });
  } catch (err) {
    log("error", "Admin support reply failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to send reply" }, { status: 500 });
  }
}
