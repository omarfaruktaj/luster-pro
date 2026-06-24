import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { audit, log } from "@/lib/server/logger";
import { z } from "zod";

/**
 * Admin system settings.
 *
 * Settings are stored as key-value pairs in the CustomScript table (reusing
 * the existing flexible schema with type="setting"). In a future migration
 * these should move to a dedicated Settings model.
 *
 * GET  — returns all settings
 * PATCH — updates one or more settings
 */

// Default settings (used when no DB records exist yet)
const DEFAULTS: Record<string, string> = {
  business_hours: "07:00-23:00",
  vat_rate: "5",
  min_booking_notice_hours: "2",
  max_concurrent_bookings_per_area: "3",
  urgent_surcharge_percent: "20",
  weekend_surcharge_percent: "15",
  fleet_discount_percent: "15",
  maintenance_mode: "false",
  feature_recurring_bookings: "true",
  feature_blog: "true",
  feature_fleet_inquiry: "true",
  feature_waitlist: "true",
};

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const records = await db.customScript.findMany({
      where: { type: "setting" },
      select: { name: true, code: true },
    });
    const dbSettings: Record<string, string> = {};
    for (const r of records) {
      dbSettings[r.name] = r.code;
    }
    // Merge defaults with DB overrides
    const settings = { ...DEFAULTS, ...dbSettings };
    return NextResponse.json({ settings });
  } catch (err) {
    log("error", "Settings GET failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

const updateSchema = z.object({
  settings: z.record(z.string(), z.string()),
});

export async function PATCH(req: NextRequest) {
  let session;
  try {
    session = await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const parsed = updateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const entries = Object.entries(parsed.data.settings);
    for (const [key, value] of entries) {
      // Upsert each setting as a CustomScript record with type="setting"
      const existing = await db.customScript.findFirst({
        where: { name: key, type: "setting" },
      });
      if (existing) {
        await db.customScript.update({
          where: { id: existing.id },
          data: { code: value },
        });
      } else {
        await db.customScript.create({
          data: { name: key, type: "setting", code: value, position: "head", enabled: true },
        });
      }
    }

    await audit({ actorId: session.uid, action: "SETTINGS_UPDATED", entity: "system", metadata: { keys: entries.map(([k]) => k) } });
    log("info", "Admin settings updated", { adminId: session.uid, keys: entries.map(([k]) => k) });

    return NextResponse.json({ ok: true });
  } catch (err) {
    log("error", "Settings PATCH failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
