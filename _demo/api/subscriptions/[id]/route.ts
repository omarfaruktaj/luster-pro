import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const body = await req.json();
    const { action } = body as { action: "pause" | "resume" | "cancel" };

    if (!action || !["pause", "resume", "cancel"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const sub = await db.subscription.findUnique({ where: { id } });
    // Ownership OR admin override — admins can manage any customer's subscription.
    if (!sub || (sub.customerId !== session.uid && session.role !== "ADMIN")) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    let status = sub.status;
    if (action === "pause") status = "PAUSED";
    else if (action === "resume") status = "ACTIVE";
    else if (action === "cancel") status = "CANCELLED";

    const updated = await db.subscription.update({ where: { id }, data: { status } });
    return NextResponse.json({ subscription: updated });
  } catch (err) {
    log("error", "Subscription PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
  }
}
