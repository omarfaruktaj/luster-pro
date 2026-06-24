import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { updateLeadStatusSchema } from "@/lib/server/validation";
import { parsePagination, paginate } from "@/lib/server/pagination";


export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q");
    const page = parsePagination(searchParams);

    const where = {
      ...(status && status !== "ALL" ? { status } : {}),
      ...(q ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
          { phone: { contains: q, mode: "insensitive" as const } },
        ],
      } : {}),
    };

    const [leads, total] = await Promise.all([
      db.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: page.skip,
        take: page.limit,
      }),
      db.lead.count({ where }),
    ]);

    return NextResponse.json(paginate(leads, total, page));
  } catch (err) {
    log("error", "Admin leads list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = updateLeadStatusSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { id, status } = parsed.data;
    const lead = await db.lead.update({ where: { id }, data: { status } });
    await audit({ actorId: session.uid, action: "LEAD_STATUS_CHANGED", entity: "lead", entityId: id, metadata: { newStatus: status } });
    return NextResponse.json({ lead });
  } catch (err) {
    log("error", "Admin lead status update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}
