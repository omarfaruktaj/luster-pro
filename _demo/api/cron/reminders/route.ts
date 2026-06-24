import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { send } from "@/lib/server/notifications";
import { log } from "@/lib/server/logger";


/**
 * Cron endpoint — called every hour by a scheduler (Vercel Cron, GitHub Actions, or external cron).
 * Sends 24h and 2h reminders for upcoming confirmed bookings.
 * Protect with CRON_SECRET header in production.
 */
export async function GET(req: NextRequest) {
  // Always require CRON_SECRET — deny access if not configured or mismatched.
  const authHeader = req.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 3600000);
    const in2h = new Date(now.getTime() + 2 * 3600000);
    let sent24 = 0;
    let sent2 = 0;

    // 24h reminders (bookings scheduled 23-25h from now, confirmed, not yet reminded)
    const upcoming24 = await db.booking.findMany({
      where: {
        status: "CONFIRMED",
        scheduledAt: { gte: in24h, lte: new Date(in24h.getTime() + 2 * 3600000) },
        notes: { not: { contains: "reminded_24h" } },
      },
      include: { customer: { select: { name: true, phone: true, email: true } } },
    });

    for (const b of upcoming24) {
      try {
        await send({
          to: b.customer?.phone || "",
          channel: "whatsapp",
          template: "booking_reminder_24h",
          data: {
            name: b.customer?.name || "Customer",
            service: b.serviceName,
            time: new Date(b.scheduledAt).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" }),
            location: b.location,
          },
        });
        await db.booking.update({ where: { id: b.id }, data: { notes: (b.notes || "") + " | reminded_24h" } });
        sent24++;
      } catch (e) {
        log("warn", "24h reminder send failed", { bookingId: b.id, reference: b.reference, error: String(e) });
      }
    }

    // 2h reminders
    const upcoming2 = await db.booking.findMany({
      where: {
        status: "CONFIRMED",
        scheduledAt: { gte: in2h, lte: new Date(in2h.getTime() + 30 * 60000) },
        notes: { not: { contains: "reminded_2h" } },
      },
      include: { customer: { select: { name: true, phone: true, email: true } } },
    });

    for (const b of upcoming2) {
      try {
        await send({
          to: b.customer?.phone || "",
          channel: "sms",
          template: "booking_reminder_2h",
          data: {
            name: b.customer?.name || "Customer",
            service: b.serviceName,
            location: b.location,
          },
        });
        await db.booking.update({ where: { id: b.id }, data: { notes: (b.notes || "") + " | reminded_2h" } });
        sent2++;
      } catch (e) {
        log("warn", "2h reminder send failed", { bookingId: b.id, reference: b.reference, error: String(e) });
      }
    }

    log("info", "Reminder cron ran", { sent24, sent2 });
    return NextResponse.json({ ok: true, sent24, sent2, ranAt: now.toISOString() });
  } catch (err) {
    log("error", "Reminder cron failed", { error: String(err) });
    return NextResponse.json({ error: "Reminder cron failed" }, { status: 500 });
  }
}
