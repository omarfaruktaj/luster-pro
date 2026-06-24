import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { getSession } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2).max(120).optional(),
  phone: z.string().min(6).max(32).optional(),
});

/**
 * PATCH /api/account/profile — update the user's profile (name, phone).
 * Email changes require a verification flow (not implemented here) so
 * email is intentionally NOT editable via this endpoint.
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const data: Record<string, string> = {};
    if (parsed.data.name !== undefined) data.name = parsed.data.name;
    if (parsed.data.phone !== undefined) data.phone = parsed.data.phone;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    // Check phone uniqueness if being updated
    if (data.phone) {
      const existing = await db.user.findFirst({
        where: { phone: data.phone, NOT: { id: session.uid } },
        select: { id: true },
      });
      if (existing) {
        return NextResponse.json({ error: "This phone number is already in use" }, { status: 409 });
      }
    }

    const user = await db.user.update({
      where: { id: session.uid },
      data,
      select: { id: true, name: true, email: true, phone: true, role: true, loyaltyPoints: true, referralCode: true },
    });

    await audit({ actorId: session.uid, action: "PROFILE_UPDATED", entity: "user", entityId: session.uid, metadata: { fields: Object.keys(data) } });
    log("info", "Profile updated", { userId: session.uid, fields: Object.keys(data) });

    return NextResponse.json({ user });
  } catch (err) {
    log("error", "Profile update failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
