import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Service catalog management.
 * GET  — list all services
 * POST — create a new service
 */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const services = await db.service.findMany({
      orderBy: [{ category: "asc" }, { basePrice: "asc" }],
    });
    return NextResponse.json({ services });
  } catch (err) {
    log("error", "Admin services list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}

const createSchema = z.object({
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/, "Slug must be lowercase, alphanumeric, hyphens only"),
  name: z.string().min(1).max(120),
  description: z.string().min(1).max(1000),
  basePrice: z.number().min(0).max(10000),
  durationMin: z.number().int().min(5).max(600),
  category: z.enum(["WASH", "DETAIL", "COATING", "ADDON"]),
  icon: z.string().max(40).optional(),
  popular: z.boolean().default(false),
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
    const service = await db.service.create({
      data: {
        slug: body.slug,
        name: body.name,
        description: body.description,
        basePrice: body.basePrice,
        durationMin: body.durationMin,
        category: body.category,
        icon: body.icon || null,
        popular: body.popular,
      },
    });
    await audit({ actorId: session.uid, action: "SERVICE_CREATED", entity: "service", entityId: service.id, metadata: { slug: body.slug, name: body.name } });
    log("info", "Service created", { serviceId: service.id, adminId: session.uid });
    return NextResponse.json({ service }, { status: 201 });
  } catch (err) {
    log("error", "Service create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}
