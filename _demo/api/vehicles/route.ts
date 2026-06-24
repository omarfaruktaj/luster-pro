import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { createVehicleSchema } from "@/lib/server/validation";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const vehicles = await db.vehicle.findMany({
      where: { ownerId: session.uid },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ vehicles });
  } catch (err) {
    log("error", "Vehicle list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch vehicles" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = createVehicleSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    const vehicle = await db.vehicle.create({
      data: {
        ownerId: session.uid,
        make: body.make,
        model: body.model,
        year: body.year ?? null,
        plate: body.plate ?? null,
        type: body.type,
        size: body.size,
        color: body.color ?? null,
      },
    });
    return NextResponse.json({ vehicle });
  } catch (err) {
    log("error", "Vehicle create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create vehicle" }, { status: 500 });
  }
}
