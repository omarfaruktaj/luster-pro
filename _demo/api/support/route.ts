import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { z } from "zod";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const tickets = await db.supportTicket.findMany({
      where: { customerId: session.uid },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ tickets });
  } catch (err) {
    log("error", "Support tickets fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = z.object({
      subject: z.string().min(3).max(200),
      message: z.string().min(10).max(5000),
      priority: z.enum(["NORMAL", "HIGH", "URGENT"]).default("NORMAL"),
    }).safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { subject, message, priority } = parsed.data;
    const ticket = await db.supportTicket.create({
      data: {
        customerId: session.uid,
        subject,
        message,
        priority,
        status: "OPEN",
      },
    });
    return NextResponse.json({ ticket });
  } catch (err) {
    log("error", "Ticket create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
  }
}
