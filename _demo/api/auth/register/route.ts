import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { hashPassword, setSessionCookie } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password } = await req.json();
    if (!email || !password || password.length < 6) {
      return NextResponse.json({ error: "Email and a 6+ char password are required" }, { status: 400 });
    }
    const existing = await db.user.findUnique({ where: { email: String(email).toLowerCase() } });
    if (existing?.password) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }
    const hash = await hashPassword(String(password));

    if (existing) {
      // Guest user (created from a booking) — upgrade to a full account
      const user = await db.user.update({
        where: { id: existing.id },
        data: {
          name: name ?? existing.name,
          phone: phone || existing.phone,
          password: hash,
          referralCode: existing.referralCode || "LST" + Math.random().toString(36).slice(2, 7).toUpperCase(),
        },
      });
      await setSessionCookie(user.id, user.role);
      return NextResponse.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role, loyaltyPoints: user.loyaltyPoints, referralCode: user.referralCode },
      });
    }

    const user = await db.user.create({
      data: {
        email: String(email).toLowerCase(),
        name: name || undefined,
        phone: phone || undefined,
        password: hash,
        referralCode: "LST" + Math.random().toString(36).slice(2, 7).toUpperCase(),
        role: "CUSTOMER",
      },
    });
    await setSessionCookie(user.id, user.role);
    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, loyaltyPoints: user.loyaltyPoints, referralCode: user.referralCode },
    });
  } catch (err) {
    log("error", "Register failed", { error: String(err) });
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
