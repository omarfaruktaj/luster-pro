import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { log } from "@/lib/server/logger";
import { SERVICES } from "@/lib/data";

/**
 * Public service catalog.
 *
 * Returns DB-managed services (admin CRUD) with fallback to the static
 * catalog if the DB is empty or the query fails. This lets the admin
 * /services page propagate price changes to the customer-facing booking
 * flow without requiring a code deploy.
 */
export async function GET(_req: NextRequest) {
  try {
    const dbServices = await db.service.findMany({
      where: { category: { in: ["WASH", "DETAIL", "COATING"] } },
      orderBy: [{ category: "asc" }, { basePrice: "asc" }],
    });

    if (dbServices.length === 0) {
      // Fallback to static catalog
      return NextResponse.json({ services: SERVICES, source: "static" });
    }

    // Map DB services to the same shape as the static catalog
    const services = dbServices.map((s) => ({
      slug: s.slug,
      name: s.name,
      tagline: s.description,
      basePrice: s.basePrice,
      durationMin: s.durationMin,
      popular: s.popular,
      icon: s.icon || "sparkle",
    }));

    return NextResponse.json({ services, source: "db" });
  } catch (err) {
    log("warn", "Services API failed, falling back to static", { error: String(err) });
    return NextResponse.json({ services: SERVICES, source: "static" });
  }
}
