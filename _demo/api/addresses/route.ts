import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { addressSchema } from "@/lib/server/validation";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const addresses = await db.savedAddress.findMany({
      where: { ownerId: session.uid },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ addresses });
  } catch (err) {
    log("error", "Address list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch addresses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = addressSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const body = parsed.data;
    if (body.isDefault) {
      await db.savedAddress.updateMany({ where: { ownerId: session.uid }, data: { isDefault: false } });
    }
    const addr = await db.savedAddress.create({
      data: {
        ownerId: session.uid,
        label: body.label,
        address: body.address,
        area: body.area ?? null,
        lat: body.lat ?? null,
        lng: body.lng ?? null,
        isDefault: body.isDefault,
      },
    });
    return NextResponse.json({ address: addr });
  } catch (err) {
    log("error", "Address create failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to create address" }, { status: 500 });
  }
}
