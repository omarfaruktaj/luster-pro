import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { log } from "@/lib/server/logger";


/** Public endpoint — returns all ENABLED custom scripts for site injection. */
export async function GET() {
  try {
    const scripts = await db.customScript.findMany({
      where: { enabled: true, type: { not: "setting" } },
      select: { id: true, name: true, type: true, position: true, code: true },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ scripts });
  } catch (err) {
    log("error", "Custom scripts fetch failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch scripts" }, { status: 500 });
  }
}
