import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { z } from "zod";
import { log } from "@/lib/server/logger";


const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email().optional().or(z.literal("")),
  area: z.string(),
  service: z.string(),
  vehicleType: z.string(),
  preferredDate: z.string().optional(),
});

/** Join the waitlist when a time slot is fully booked. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const session = await getSession();
    const entry = await db.waitlist.create({
      data: {
        ...parsed.data,
        email: parsed.data.email || null,
        preferredDate: parsed.data.preferredDate ? new Date(parsed.data.preferredDate) : null,
        status: "WAITING",
      },
    });
    log("info", "Waitlist entry created", { id: entry.id, area: parsed.data.area, service: parsed.data.service });
    return NextResponse.json({ ok: true, id: entry.id, message: "You're on the waitlist! We'll notify you if a slot opens up." });
  } catch (err) {
    log("error", "Waitlist create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to join waitlist" }, { status: 500 });
  }
}

/** Admin: list waitlist entries. */
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    const entries = await db.waitlist.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    return NextResponse.json({ entries });
  } catch (err) {
    log("warn", "Waitlist list failed", { error: String(err) });
    return NextResponse.json({ entries: [] });
  }
}
