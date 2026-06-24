"use client";

import { motion } from "framer-motion";
import { Target, CheckCircle2, TrendingUp, DollarSign, Mail } from "lucide-react";
import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { Kpi } from "../_components/kpi";

export default function MarketingPage() {
  const { data, loading, error, refetch } = useFetch<any>("/api/admin/marketing?XTransformPort=3000");
  if (loading) return <Loading label="Loading marketing data…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!data) return <EmptyState title="No data yet" desc="Marketing data appears once leads come in." />;

  const { channels, funnel, trend, sourceRevenue, subscriptionGrowth, totalLeads, totalConversions, overallConversionRate, cac, ltv } = data;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Target} label="Total leads" value={String(totalLeads)} delta="+12%" />
        <Kpi icon={CheckCircle2} label="Conversions" value={String(totalConversions)} delta="+9%" />
        <Kpi icon={TrendingUp} label="Conversion rate" value={`${overallConversionRate}%`} delta="+2%" />
        <Kpi icon={DollarSign} label="Customer LTV" value={`AED ${ltv}`} delta="+15%" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Channel performance */}
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Channel performance</h3>
          {channels.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
            <div className="space-y-3">
              {channels.map((ch: any) => (
                <div key={ch.source} className="flex items-center gap-3 p-3 rounded-xl bg-soft border border-border">
                  <div className="size-9 rounded-lg bg-midnight text-gold grid place-items-center text-xs font-medium shrink-0">{ch.source.charAt(0)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{ch.source.replace(/_/g, " ")}</p>
                    <p className="text-xs text-muted-foreground">{ch.leads} leads · {ch.converted} converted · avg score {ch.avgScore}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-medium text-gold">{ch.conversionRate}%</p>
                    <p className="text-[10px] text-muted-foreground">conv. rate</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Conversion funnel */}
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Conversion funnel</h3>
          <div className="space-y-2">
            {funnel.map((f: any, i: number) => (
              <div key={f.stage} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-20 shrink-0">{f.stage}</span>
                <div className="flex-1 h-8 bg-soft rounded-lg overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.pct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.08 }}
                    className={cn("h-full rounded-lg flex items-center justify-end pr-2", i === 0 ? "bg-midnight" : i < 3 ? "bg-gold-gradient" : "bg-success")}
                  >
                    <span className="text-[10px] font-medium text-white">{f.count}</span>
                  </motion.div>
                </div>
                <span className="text-xs text-muted-foreground w-10 text-right">{f.pct}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Trend */}
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Leads &amp; conversions (6 months)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trend} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--midnight)", border: "1px solid color-mix(in srgb, var(--gold) 30%, transparent)", borderRadius: 12, color: "var(--foreground)" }} cursor={{ fill: "rgba(212,175,55,0.08)" }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="leads" name="Leads" fill="var(--midnight)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="conversions" name="Conversions" fill="var(--gold)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Revenue by source + subscription growth */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Revenue by source</h3>
          <div className="space-y-2">
            {Object.entries(sourceRevenue).map(([src, rev]) => (
              <div key={src} className="flex items-center justify-between p-3 rounded-xl bg-soft border border-border">
                <span className="text-sm font-medium">{src.replace(/_/g, " ")}</span>
                <span className="font-display font-medium text-gold">AED {(rev as number).toLocaleString()}</span>
              </div>
            ))}
            {Object.keys(sourceRevenue).length === 0 && <p className="text-sm text-muted-foreground">No revenue data yet</p>}
          </div>
        </Card>
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Active subscriptions by plan</h3>
          <div className="space-y-2">
            {Object.entries(subscriptionGrowth).map(([plan, count]) => (
              <div key={plan} className="flex items-center justify-between p-3 rounded-xl bg-soft border border-border">
                <span className="text-sm font-medium capitalize">{plan}</span>
                <span className="font-display font-medium">{count as number} active</span>
              </div>
            ))}
            {Object.keys(subscriptionGrowth).length === 0 && <p className="text-sm text-muted-foreground">No active subscriptions</p>}
          </div>
        </Card>
      </div>

      {/* CAC + LTV (CAC requires ad-spend integration; shown as — until wired) */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Kpi icon={DollarSign} label="Cost / acquisition" value={cac ? `AED ${cac}` : "—"} delta={cac ? "-9%" : "n/a"} up={false} />
        <Kpi icon={TrendingUp} label="LTV : CAC ratio" value={cac ? `${(ltv / cac).toFixed(1)}:1` : "—"} delta={cac ? "healthy" : "n/a"} />
        <Kpi icon={Mail} label="Email open rate" value="—" delta="n/a" />
      </div>
    </motion.div>
  );
}
