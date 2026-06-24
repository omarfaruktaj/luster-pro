import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";


/** List all users with roles (for permission management). */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const users = await db.user.findMany({
      where: { role: { in: ["ADMIN", "FLEET_MANAGER"] } },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
    });
    return NextResponse.json({ users });
  } catch (err) {
    log("error", "Admin permissions list failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}

/** Update a user's role (promote/demote). */
export async function PATCH(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { userId, role } = await req.json();
    if (!userId || !["CUSTOMER", "ADMIN", "FLEET_MANAGER"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    // Prevent self-demotion
    if (userId === session.uid && role !== "ADMIN") {
      return NextResponse.json({ error: "You cannot demote yourself" }, { status: 400 });
    }
    const user = await db.user.update({ where: { id: userId }, data: { role } });
    await audit({ actorId: session.uid, action: "ROLE_CHANGED", entity: "user", entityId: userId, metadata: { newRole: role, targetEmail: user.email } });
    return NextResponse.json({ user: { id: user.id, role: user.role } });
  } catch (err) {
    log("error", "Admin role change failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 });
  }
}
