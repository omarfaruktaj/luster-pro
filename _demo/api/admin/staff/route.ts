import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Staff/Crew management.
 * GET  — list all staff (optional ?status= filter)
 * POST — create a new staff member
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
    const staff = await db.staff.findMany({
      where: status && status !== "ALL" ? { status } : {},
      orderBy: { createdAt: "desc" },
    });

    // Derive performance stats from today's bookings by area
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todaysBookings = await db.booking.findMany({
      where: { scheduledAt: { gte: todayStart } },
      select: { area: true, status: true, total: true },
    });

    const staffWithStats = staff.map((s) => {
      const areas = JSON.parse(s.areas || "[]") as string[];
      const myBookings = todaysBookings.filter((b) => areas.includes(b.area || ""));
      return {
        ...s,
        areas,
        todayCount: myBookings.length,
        todayCompleted: myBookings.filter((b) => b.status === "COMPLETED").length,
        todayRevenue: myBookings.filter((b) => b.status === "COMPLETED").reduce((sum, b) => sum + b.total, 0),
      };
    });

    return NextResponse.json({ staff: staffWithStats });
  } catch (err) {
    log("error", "Admin staff list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch staff" }, { status: 500 });
  }
}

const createSchema = z.object({
  name: z.string().min(1).max(120),
  phone: z.string().max(32).optional(),
  email: z.string().email().max(200).optional().or(z.literal("")),
  role: z.enum(["CREW", "LEAD", "MANAGER"]).default("CREW"),
  areas: z.array(z.string()).default([]),
  status: z.enum(["ACTIVE", "OFF_DUTY", "TERMINATED"]).default("ACTIVE"),
});

export async function POST(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = createSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    const staff = await db.staff.create({
      data: {
        name: body.name,
        phone: body.phone || null,
        email: body.email || null,
        role: body.role,
        areas: JSON.stringify(body.areas),
        status: body.status,
      },
    });
    await audit({ actorId: session.uid, action: "STAFF_CREATED", entity: "staff", entityId: staff.id, metadata: { name: body.name, role: body.role } });
    log("info", "Staff member created", { staffId: staff.id, adminId: session.uid });
    return NextResponse.json({ staff }, { status: 201 });
  } catch (err) {
    log("error", "Staff create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create staff member" }, { status: 500 });
  }
}
