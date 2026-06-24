import { NextRequest, NextResponse } from "next/server";
import { calculateQuote } from "@/lib/pricing";
import { VEHICLES, type VehicleType } from "@/lib/data";
import { log } from "@/lib/server/logger";


export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      vehicleType = "SEDAN",
      serviceSlug = "premium-wash",
      addons = [],
      urgent = false,
      weekend = false,
      subscription = "none",
      fleetSize = 0,
    } = body;

    if (!VEHICLES.some((v) => v.type === vehicleType)) {
      return NextResponse.json({ error: "Invalid vehicle type" }, { status: 400 });
    }

    const quote = calculateQuote({
      vehicleType: vehicleType as VehicleType,
      serviceSlug,
      addonSlugs: addons,
      area: "",
      urgent,
      weekend,
      subscription,
      fleetSize,
    });

    return NextResponse.json({ quote });
  } catch (err) {
    log("error", "Quote calculation failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to calculate quote" }, { status: 500 });
  }
}
