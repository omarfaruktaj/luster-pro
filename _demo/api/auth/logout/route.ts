import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function POST() {
  try {
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Logout failed", { error: String(err) });
    return NextResponse.json({ error: "Logout failed" }, { status: 500 });
  }
}
