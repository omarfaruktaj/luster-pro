import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession, hashPassword, verifyPassword, setSessionCookie } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(200),
});

/** POST /api/account/password — change password (requires current password). */
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "New password must be 8+ characters" }, { status: 400 });

    const user = await db.user.findUnique({ where: { id: session.uid }, select: { password: true, role: true } });
    if (!user?.password) return NextResponse.json({ error: "No password set" }, { status: 400 });

    const valid = await verifyPassword(parsed.data.currentPassword, user.password);
    if (!valid) return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });

    const hash = await hashPassword(parsed.data.newPassword);
    await db.user.update({ where: { id: session.uid }, data: { password: hash } });

    // Rotate the session cookie so old tokens are invalidated.
    await setSessionCookie(session.uid, user.role);

    await audit({ actorId: session.uid, action: "PASSWORD_CHANGED", entity: "user", entityId: session.uid });
    log("info", "Password changed + session rotated", { userId: session.uid });

    return NextResponse.json({ ok: true, message: "Password changed successfully." });
  } catch (err) {
    log("error", "Password change failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to change password" }, { status: 500 });
  }
}
