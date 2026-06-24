import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";

/** GET /api/admin/fleet — list all fleet contracts. */
export async function GET() {
  try {
    await requireAdmin();
    const contracts = await db.fleetContract.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ contracts });
  } catch (err) {
    log("error", "Admin fleet list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch fleet contracts" }, { status: 500 });
  }
}

/** POST /api/admin/fleet — create a fleet contract manually. */
export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const { companyName, contactName, contactPhone, contactEmail, vehicleCount, serviceFrequency, monthlyValue, status } = await req.json();
    if (!companyName || !contactName || !contactPhone || !vehicleCount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const contract = await db.fleetContract.create({
      data: { companyName, contactName, contactPhone, contactEmail, vehicleCount: Number(vehicleCount), serviceFrequency: serviceFrequency || "WEEKLY", monthlyValue: Number(monthlyValue) || 0, status: status || "PROSPECT" },
    });
    await audit({ action: "FLEET_CONTRACT_CREATED", entity: "fleet", entityId: contract.id });
    return NextResponse.json({ contract }, { status: 201 });
  } catch (err) {
    log("error", "Admin fleet create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create fleet contract" }, { status: 500 });
  }
}
