import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


/** Financial reporting: revenue by day/month, VAT collected, refunds, MRR. */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const now = new Date();
  const startThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [bookings, refunds, subscriptions] = await Promise.all([
    db.booking.findMany({ select: { total: true, paymentStatus: true, status: true, createdAt: true, paymentMethod: true } }),
    db.booking.findMany({ where: { paymentStatus: "REFUNDED" }, select: { total: true, createdAt: true } }),
    db.subscription.findMany({ where: { status: "ACTIVE" }, select: { pricePerMonth: true, plan: true } }),
  ]);

  // Revenue this month (completed + paid)
  const revenueMTD = bookings
    .filter((b) => b.createdAt >= startThisMonth && b.paymentStatus === "PAID")
    .reduce((s, b) => s + b.total, 0);
  const revenueLastMonth = bookings
    .filter((b) => b.createdAt >= startLastMonth && b.createdAt < startThisMonth && b.paymentStatus === "PAID")
    .reduce((s, b) => s + b.total, 0);

  // VAT = total / 1.05 * 0.05
  const vatCollected = Math.round(revenueMTD / 1.05 * 0.05);
  const totalRefunded = refunds.reduce((s, b) => s + b.total, 0);
  const subMRR = subscriptions.reduce((s, sub) => s + sub.pricePerMonth, 0);
  const netRevenue = revenueMTD - totalRefunded;

  // 30-day daily revenue
  const daily: { date: string; revenue: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const next = new Date(day.getTime() + 86400000);
    const rev = bookings
      .filter((b) => b.createdAt >= day && b.createdAt < next && b.paymentStatus === "PAID")
      .reduce((s, b) => s + b.total, 0);
    daily.push({ date: day.toLocaleDateString("en", { day: "numeric", month: "short" }), revenue: rev });
  }

  // Payment method breakdown
  const methodBreakdown: Record<string, number> = {};
  bookings.filter((b) => b.paymentStatus === "PAID").forEach((b) => {
    methodBreakdown[b.paymentMethod] = (methodBreakdown[b.paymentMethod] || 0) + b.total;
  });

  return NextResponse.json({
    revenueMTD,
    revenueLastMonth,
    revenueDelta: revenueLastMonth ? Math.round(((revenueMTD - revenueLastMonth) / revenueLastMonth) * 100) : 0,
    vatCollected,
    totalRefunded,
    netRevenue,
    subMRR,
    totalRevenue: bookings.filter((b) => b.paymentStatus === "PAID").reduce((s, b) => s + b.total, 0),
    dailyRevenue: daily,
    methodBreakdown,
  });
  } catch (err) {
    log("error", "Admin revenue failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to compute revenue" }, { status: 500 });
  }
}
