import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const vehicle = await db.vehicle.findUnique({ where: { id } });
    if (!vehicle || vehicle.ownerId !== session.uid) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await db.vehicle.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Vehicle delete failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to delete vehicle" }, { status: 500 });
  }
}
