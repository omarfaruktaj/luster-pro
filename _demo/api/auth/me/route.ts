import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ user: null });
    const user = await db.user.findUnique({
      where: { id: session.uid },
      select: { id: true, name: true, email: true, phone: true, role: true, loyaltyPoints: true, referralCode: true },
    });
    return NextResponse.json({ user });
  } catch (err) {
    log("error", "Auth me failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch session" }, { status: 500 });
  }
}
