import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";
import { send } from "@/lib/server/notifications";
import { randomBytes, createHash } from "node:crypto";
import { z } from "zod";
import { SITE } from "@/config/site";

/** Hash a reset token before storing (never store raw tokens). */
function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

const requestSchema = z.object({
  email: z.string().email().max(200),
});

const resetSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

/** Request or complete a password reset. */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Step 1: request reset
    if (body && "email" in body && !body.token) {
      const parsed = requestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid email", details: parsed.error.flatten().fieldErrors }, { status: 400 });
      }
      const { email } = parsed.data;
      const user = await db.user.findUnique({ where: { email: email.toLowerCase() }, select: { id: true, name: true, password: true } });
      // Always return ok — never reveal whether an account exists (enumeration protection).
      if (user?.password) {
        const resetToken = randomBytes(32).toString("hex");
        const tokenHash = hashToken(resetToken);
        const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 min

        // Invalidate any previous unused tokens for this user.
        await db.passwordResetToken.updateMany({
          where: { userId: user.id, used: false },
          data: { used: true },
        }).catch(() => {});

        await db.passwordResetToken.create({
          data: { userId: user.id, tokenHash, expiresAt },
        });

        // Email the reset link (no-op in dev when no ESP is configured).
        const resetUrl = `${SITE.url}/reset-password?token=${resetToken}`;
        await send({
          to: email,
          channel: "email",
          template: "password_reset",
          data: { name: user.name || "there", resetUrl },
        }).catch((e) => log("warn", "Password reset email send failed", { userId: user.id, error: String(e) }));

        log("info", "Password reset token generated", { userId: user.id });
      }

      return NextResponse.json({ ok: true, message: "If an account exists, a reset link has been sent." });
    }

    // Step 2: reset with token + new password
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const { token, newPassword } = parsed.data;

    const tokenHash = hashToken(token);

    // Verify token against DB
    const resetRecord = await db.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!resetRecord || resetRecord.used || resetRecord.expiresAt < new Date()) {
      return NextResponse.json({ error: "Invalid or expired reset token" }, { status: 400 });
    }

    if (!resetRecord.user) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

    // Hash new password and update
    const hash = await hashPassword(newPassword);
    await db.user.update({ where: { id: resetRecord.userId }, data: { password: hash } });

    // Mark token as used
    await db.passwordResetToken.update({ where: { id: resetRecord.id }, data: { used: true } });

    log("info", "Password reset completed", { userId: resetRecord.userId });
    return NextResponse.json({ ok: true, message: "Password reset successful." });
  } catch (err) {
    log("error", "Password reset failed", { error: String(err) });
    return NextResponse.json({ error: "Password reset failed" }, { status: 500 });
  }
}
