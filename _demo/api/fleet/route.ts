import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession, requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { fleetInquirySchema } from "@/lib/server/validation";


/**
 * GET /api/fleet — list fleet contracts.
 * ADMIN-only: contracts contain contact PII (name/phone/email) and commercial
 * monthly values. Customers/fleet-managers must not enumerate other companies' deals.
 */
export async function GET() {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const contracts = await db.fleetContract.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ contracts });
  } catch (err) {
    log("error", "Fleet contracts fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch fleet contracts" }, { status: 500 });
  }
}

/**
 * POST /api/fleet — public fleet inquiry submission (lead capture).
 * Validates input with zod; no auth required (it's a lead form).
 */
export async function POST(req: NextRequest) {
  try {
    const parsed = fleetInquirySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;

    const monthlyValue = Math.round(body.vehicleCount * 45 * 4); // rough estimate
    const contract = await db.fleetContract.create({
      data: {
        companyName: body.companyName,
        contactName: body.contactName,
        contactPhone: body.contactPhone,
        contactEmail: body.contactEmail || null,
        vehicleCount: body.vehicleCount,
        serviceFrequency: body.serviceFrequency,
        monthlyValue,
        status: "PROSPECT",
      },
    });

    // Create a lead for the sales pipeline
    await db.lead.create({
      data: {
        name: body.contactName,
        email: body.contactEmail || null,
        phone: body.contactPhone,
        source: "DIRECT",
        type: "FLEET",
        interest: `Fleet inquiry — ${body.companyName} (${body.vehicleCount} vehicles)`,
        score: 90,
        status: "NEW",
      },
    }).catch((e) => log("warn", "Fleet: lead creation failed", { company: body.companyName, error: String(e) }));

    return NextResponse.json({ contract });
  } catch (err) {
    log("error", "Fleet contract create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create fleet inquiry" }, { status: 500 });
  }
}
