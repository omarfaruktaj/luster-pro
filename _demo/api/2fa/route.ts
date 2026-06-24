import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { generateSecret, verifyTOTP, buildOtpAuthUri } from "@/lib/server/totp";
import { z } from "zod";
import { SITE } from "@/config/site";


const twoFactorSchema = z.object({
  action: z.enum(["enable", "verify", "disable"]),
  code: z.string().regex(/^\d{6}$/).optional(),
});

/**
 * Two-factor authentication (TOTP, RFC 6238).
 *
 * Flow:
 *  - enable: generates a per-user base32 secret (stored on User.twoFactorSecret),
 *    returns an otpauth:// URI for the user to scan with an authenticator app.
 *    twoFactorEnabled stays false until verify succeeds.
 *  - verify: checks the user-supplied 6-digit code against the stored secret;
 *    on success sets twoFactorEnabled = true.
 *  - disable: clears the secret + flag (requires a valid current code).
 *
 * The secret is NEVER returned after the initial "enable" call. Verification
 * is constant-time. No code is ever returned to the client.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = twoFactorSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { action, code } = parsed.data;

    const user = await db.user.findUnique({
      where: { id: session.uid },
      select: { email: true, twoFactorEnabled: true, twoFactorSecret: true },
    });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (action === "enable") {
      if (user.twoFactorEnabled) {
        return NextResponse.json({ error: "2FA is already enabled" }, { status: 400 });
      }
      // Generate (or regenerate if a pending enable was never verified) a fresh secret.
      const secret = generateSecret(20);
      await db.user.update({
        where: { id: session.uid },
        data: { twoFactorSecret: secret },
      });
      const uri = buildOtpAuthUri({
        secret,
        account: user.email,
        issuer: SITE.name,
      });
      await audit({ actorId: session.uid, action: "2FA_ENABLE_INITIATED", entity: "user", entityId: session.uid });
      return NextResponse.json({
        ok: true,
        secret, // shown once for manual entry
        uri, // otpauth:// URI for QR codes
        message: "Scan the QR code with your authenticator app (Google Authenticator, Authy, 1Password), then enter the 6-digit code below.",
      });
    }

    if (action === "verify") {
      if (user.twoFactorEnabled) {
        return NextResponse.json({ error: "2FA is already enabled" }, { status: 400 });
      }
      if (!user.twoFactorSecret) {
        return NextResponse.json({ error: "No pending 2FA setup. Call enable first." }, { status: 400 });
      }
      if (!code) {
        return NextResponse.json({ error: "Verification code required" }, { status: 400 });
      }
      if (!verifyTOTP(user.twoFactorSecret, code)) {
        return NextResponse.json({ error: "Invalid or expired code. Try again." }, { status: 400 });
      }
      await db.user.update({
        where: { id: session.uid },
        data: { twoFactorEnabled: true },
      });
      await audit({ actorId: session.uid, action: "2FA_ENABLED", entity: "user", entityId: session.uid });
      log("info", "2FA enabled", { userId: session.uid });
      return NextResponse.json({ ok: true, message: "2FA enabled successfully." });
    }

    if (action === "disable") {
      if (!user.twoFactorEnabled) {
        return NextResponse.json({ error: "2FA is not enabled" }, { status: 400 });
      }
      if (!code || !user.twoFactorSecret || !verifyTOTP(user.twoFactorSecret, code)) {
        return NextResponse.json({ error: "A valid current code is required to disable 2FA" }, { status: 400 });
      }
      await db.user.update({
        where: { id: session.uid },
        data: { twoFactorEnabled: false, twoFactorSecret: null },
      });
      await audit({ actorId: session.uid, action: "2FA_DISABLED", entity: "user", entityId: session.uid });
      log("warn", "2FA disabled", { userId: session.uid });
      return NextResponse.json({ ok: true, message: "2FA disabled." });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    log("error", "2FA route failed", { error: String(err) });
    return NextResponse.json({ error: "2FA request failed" }, { status: 500 });
  }
}

/** GET — returns whether 2FA is currently enabled for the session user. */
export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const user = await db.user.findUnique({
      where: { id: session.uid },
      select: { twoFactorEnabled: true, twoFactorSecret: true },
    });
    return NextResponse.json({
      enabled: user?.twoFactorEnabled ?? false,
      pending: !!user?.twoFactorSecret && !user?.twoFactorEnabled,
    });
  } catch (err) {
    log("error", "2FA status failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch 2FA status" }, { status: 500 });
  }
}
