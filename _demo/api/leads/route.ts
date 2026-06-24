import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { z } from "zod";


const leadSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(200).optional().or(z.literal("")),
  phone: z.string().min(6).max(32),
  source: z.string().max(40).default("DIRECT"),
  type: z.enum(["INDIVIDUAL", "FLEET", "CORPORATE"]).default("INDIVIDUAL"),
  message: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = leadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { name, email, phone, source, type, message } = parsed.data;

    let user = await db.user.findFirst({ where: { phone } });
    if (!user) {
      user = await db.user.create({
        data: {
          email: email || `${phone.replace(/[^a-z0-9]/gi, "")}@guest.lustre.ae`,
          name,
          phone,
          role: "CUSTOMER",
          referralCode: "LST" + Math.random().toString(36).slice(2, 7).toUpperCase(),
        },
      });
    }

    const lead = await db.lead.create({
      data: {
        name,
        email: email || null,
        phone,
        source,
        type,
        message: message || null,
        score: type === "FLEET" ? 75 : 55,
        status: "NEW",
        customerId: user.id,
      },
    });

    return NextResponse.json({ ok: true, id: lead.id });
  } catch (err) {
    log("error", "Lead create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const leads = await db.lead.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
    return NextResponse.json({ leads });
  } catch (err) {
    log("warn", "Lead list failed", { error: String(err) });
    return NextResponse.json({ leads: [] });
  }
}
