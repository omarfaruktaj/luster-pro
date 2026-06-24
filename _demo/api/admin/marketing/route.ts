import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { log } from "@/lib/server/logger";


/** Marketing dashboard: channel performance, conversion funnel, campaign ROI. */
export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const [leads, bookings, subscriptions] = await Promise.all([
    db.lead.findMany({ select: { source: true, status: true, type: true, score: true, createdAt: true } }),
    db.booking.findMany({ select: { source: true, status: true, total: true, createdAt: true, area: true, customerId: true } }),
    db.subscription.findMany({ select: { plan: true, pricePerMonth: true, status: true, createdAt: true } }),
  ]);

  // Channel performance — leads & conversions by source
  const sources = Array.from(new Set(leads.map((l) => l.source)));
  const channels = sources.map((source) => {
    const sourceLeads = leads.filter((l) => l.source === source);
    const won = sourceLeads.filter((l) => l.status === "WON").length;
    const conv = sourceLeads.length ? Math.round((won / sourceLeads.length) * 100) : 0;
    return {
      source,
      leads: sourceLeads.length,
      converted: won,
      conversionRate: conv,
      avgScore: sourceLeads.length ? Math.round(sourceLeads.reduce((s, l) => s + l.score, 0) / sourceLeads.length) : 0,
    };
  }).sort((a, b) => b.leads - a.leads);

  // Conversion funnel — every stage reflects real DB counts (no fabricated
  // "Visitors" multiplier; wire an analytics provider for true top-of-funnel).
  const leadsTotal = leads.length;
  const funnel = [
    { stage: "Leads", count: leadsTotal, pct: leadsTotal ? 100 : 0 },
    { stage: "Contacted", count: leads.filter((l) => ["CONTACTED", "QUALIFIED", "NEGOTIATING", "WON"].includes(l.status)).length, pct: 0 },
    { stage: "Qualified", count: leads.filter((l) => ["QUALIFIED", "NEGOTIATING", "WON"].includes(l.status)).length, pct: 0 },
    { stage: "Booked", count: bookings.filter((b) => b.status !== "CANCELLED").length, pct: 0 },
    { stage: "Completed", count: bookings.filter((b) => b.status === "COMPLETED").length, pct: 0 },
  ];
  const maxFunnel = funnel[0].count || 1;
  funnel.forEach((f) => { f.pct = Math.round((f.count / maxFunnel) * 100); });

  // 6-month trend (leads + conversions)
  const now = new Date();
  const trend: { month: string; leads: number; conversions: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const mLeads = leads.filter((l) => l.createdAt >= start && l.createdAt < end);
    const mConv = mLeads.filter((l) => l.status === "WON").length;
    trend.push({ month: start.toLocaleString("en", { month: "short" }), leads: mLeads.length, conversions: mConv });
  }

  // Campaign ROI (estimated revenue by source)
  const sourceRevenue: Record<string, number> = {};
  bookings.filter((b) => b.status === "COMPLETED").forEach((b) => {
    const src = b.source || "DIRECT";
    sourceRevenue[src] = (sourceRevenue[src] || 0) + b.total;
  });

  // Subscriptions growth
  const activeSubs = subscriptions.filter((s) => s.status === "ACTIVE");
  const subByPlan: Record<string, number> = {};
  activeSubs.forEach((s) => { subByPlan[s.plan] = (subByPlan[s.plan] || 0) + 1; });

  return NextResponse.json({
    channels,
    funnel,
    trend,
    sourceRevenue,
    subscriptionGrowth: subByPlan,
    totalLeads: leads.length,
    totalConversions: leads.filter((l) => l.status === "WON").length,
    overallConversionRate: leads.length ? Math.round((leads.filter((l) => l.status === "WON").length / leads.length) * 100) : 0,
    // CAC requires ad-spend data from the advertising platforms.
    // Returns null until an ad-spend integration (Google Ads / Meta Ads API) is wired.
    cac: null,
    ltv: Math.round(bookings.filter((b) => b.status === "COMPLETED").reduce((s, b) => s + b.total, 0) / Math.max(new Set(bookings.map((b) => b.customerId)).size, 1)),
  });
  } catch (err) {
    log("error", "Admin marketing dashboard failed", { error: String(err) });
    return NextResponse.json({ error: "Failed to compute marketing dashboard" }, { status: 500 });
  }
}
