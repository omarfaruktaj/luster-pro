import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { verifyPassword, setSessionCookie } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { verifyTOTP } from "@/lib/server/totp";
import { z } from "zod";


const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
  totpCode: z.string().regex(/^\d{6}$/).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Email and password are required", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { email, password, totpCode } = parsed.data;

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, name: true, email: true, role: true, status: true, password: true, loyaltyPoints: true, referralCode: true, twoFactorEnabled: true, twoFactorSecret: true },
    });
    if (!user?.password) {
      // Use the same message for both unknown-user and wrong-password to prevent enumeration.
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    const ok = await verifyPassword(password, user.password);
    if (!ok) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Check account status — give a clear message for suspended/banned users
    if (user.status === "SUSPENDED") {
      return NextResponse.json({ error: "Your account has been suspended. Please contact support." }, { status: 403 });
    }
    if (user.status === "BANNED") {
      return NextResponse.json({ error: "Your account has been banned. Please contact support." }, { status: 403 });
    }

    // 2FA enforcement: if enabled, require a valid TOTP code.
    if (user.twoFactorEnabled && user.twoFactorSecret) {
      if (!totpCode) {
        // Tell the client a TOTP code is required without leaking whether the
        // password was correct (the client already knows — it just submitted it).
        return NextResponse.json({ error: "Two-factor code required", requiresTwoFactor: true }, { status: 401 });
      }
      if (!verifyTOTP(user.twoFactorSecret, totpCode)) {
        return NextResponse.json({ error: "Invalid two-factor code", requiresTwoFactor: true }, { status: 401 });
      }
    }

    await setSessionCookie(user.id, user.role);
    await audit({ actorId: user.id, action: "LOGIN", entity: "user", entityId: user.id, metadata: { method: user.twoFactorEnabled ? "password+2fa" : "password" } });
    return NextResponse.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, loyaltyPoints: user.loyaltyPoints, referralCode: user.referralCode },
    });
  } catch (err) {
    log("error", "Login failed", { error: String(err) });
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
