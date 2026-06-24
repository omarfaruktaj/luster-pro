import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [allBookings, allLeads, allUsers, allFleets, reviews, subscriptions, newCustomersMTDCount] = await Promise.all([
    db.booking.findMany({ select: { total: true, createdAt: true, status: true, area: true, serviceName: true } }),
    db.lead.findMany({ select: { status: true, source: true, type: true, score: true, createdAt: true } }),
    db.user.count(),
    db.fleetContract.findMany({ select: { vehicleCount: true, monthlyValue: true, status: true } }),
    db.review.findMany({ where: { approved: true }, select: { rating: true } }),
    db.subscription.findMany({ where: { status: "ACTIVE" }, select: { pricePerMonth: true, plan: true } }),
    db.user.count({ where: { createdAt: { gte: startOfMonth } } }),
  ]);

  const revenueMTD = allBookings
    .filter((b) => b.createdAt >= startOfMonth)
    .reduce((s, b) => s + b.total, 0);
  const revenuePrev = allBookings
    .filter((b) => b.createdAt >= startOfPrevMonth && b.createdAt < startOfMonth)
    .reduce((s, b) => s + b.total, 0);
  const bookingsMTD = allBookings.filter((b) => b.createdAt >= startOfMonth).length;
  const newCustomersMTD = newCustomersMTDCount;

  // 6-month revenue trend (target omitted — configure a RevenueTarget model
  // when you want a real target line; do not fabricate one as a % of actual)
  const months: { month: string; revenue: number; bookings: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const inRange = allBookings.filter((b) => b.createdAt >= start && b.createdAt < end);
    const rev = inRange.reduce((s, b) => s + b.total, 0);
    months.push({
      month: start.toLocaleString("en", { month: "short" }),
      revenue: rev,
      bookings: inRange.length,
    });
  }

  // Service mix
  const serviceCount: Record<string, number> = {};
  allBookings.forEach((b) => { serviceCount[b.serviceName] = (serviceCount[b.serviceName] || 0) + 1; });
  const colors = ["#07111F", "#D4AF37", "#10B981", "#64748B", "#94A3B8"];
  const serviceMix = Object.entries(serviceCount)
    .map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }))
    .sort((a, b) => b.value - a.value);

  // Area breakdown
  const areaCount: Record<string, number> = {};
  allBookings.forEach((b) => {
    const a = b.area || "Other";
    areaCount[a] = (areaCount[a] || 0) + 1;
  });
  const areaData = Object.entries(areaCount)
    .map(([area, bookings]) => ({ area, bookings }))
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 7);

  // Lead pipeline
  const leadStages = ["NEW", "CONTACTED", "QUALIFIED", "NEGOTIATING", "WON"];
  const pipeline = leadStages.map((stage) => {
    const inStage = allLeads.filter((l) => l.status === stage);
    return {
      stage,
      count: inStage.length,
      value: "AED " + (inStage.reduce((s, l) => s + l.score, 0) * 2).toLocaleString(),
    };
  });

  // Source breakdown — real lead counts per source (no fabricated visit numbers)
  const sourceCount: Record<string, number> = {};
  allLeads.forEach((l) => { sourceCount[l.source] = (sourceCount[l.source] || 0) + 1; });
  const sourceData = Object.entries(sourceCount).map(([source, count]) => ({
    source,
    leads: count,
    pct: Math.round((count / Math.max(allLeads.length, 1)) * 100),
  }));

  // Fleet stats
  const activeFleets = allFleets.filter((f) => f.status === "ACTIVE");
  const fleetVehicles = activeFleets.reduce((s, f) => s + f.vehicleCount, 0);
  const fleetMRR = activeFleets.reduce((s, f) => s + f.monthlyValue, 0);

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const subMRR = subscriptions.reduce((s, sub) => s + sub.pricePerMonth, 0);

  const revenueDelta = revenuePrev ? Math.round(((revenueMTD - revenuePrev) / revenuePrev) * 100) : 0;

  return NextResponse.json({
    kpis: {
      revenueMTD,
      bookingsMTD,
      newCustomers: newCustomersMTD,
      avgRating: Number(avgRating.toFixed(1)),
      activeFleets: activeFleets.length,
      fleetVehicles,
      fleetMRR,
      subMRR,
      totalCustomers: allUsers,
      totalBookings: allBookings.length,
      revenueDelta,
    },
    revenueTrend: months,
    serviceMix,
    areaData,
    pipeline,
    sourceData,
    fleetContracts: allFleets.length,
  });
  } catch (err) {
    log("error", "Admin stats failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to compute stats" }, { status: 500 });
  }
}
