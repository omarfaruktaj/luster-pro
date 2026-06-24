import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { z } from "zod";
import { log } from "@/lib/server/logger";


const schema = z.object({ email: z.string().email(), source: z.string().optional() });

/** Subscribe an email to the newsletter. Uses the User model with a newsletter flag. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Valid email required" }, { status: 400 });

    const email = parsed.data.email.toLowerCase();
    const source = parsed.data.source || "footer";

    // Upsert a lightweight subscriber record (reuse User with no password = newsletter-only)
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      log("info", "Newsletter subscribe (existing user)", { email, source });
      return NextResponse.json({ ok: true, message: "You're already subscribed!" });
    }

    await db.user.create({
      data: {
        email,
        name: null,
        role: "CUSTOMER",
        referralCode: "NEWS" + Math.random().toString(36).slice(2, 7).toUpperCase(),
      },
    });

    log("info", "Newsletter subscribe", { email, source });
    return NextResponse.json({ ok: true, message: "Subscribed! Check your inbox for a welcome offer." });
  } catch (err) {
    log("error", "Newsletter subscribe failed", { error: String(err) });
    return NextResponse.json({ error: "Subscription failed" }, { status: 500 });
  }
}
