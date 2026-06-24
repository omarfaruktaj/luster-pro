"use client";

import { motion } from "framer-motion";
import { DollarSign, CalendarClock, Users, Star, Truck, Activity } from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { Kpi } from "./_components/kpi";
import { SERVICE_LABELS } from "./_components/constants";

export default function DashboardPage() {
  const { data, loading, error, refetch } = useFetch<any>("/api/admin/stats?XTransformPort=3000");
  if (loading) return <Loading label="Loading analytics…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!data) return <EmptyState title="No data yet" desc="Stats will appear once bookings come in." />;
  const { kpis, revenueTrend, serviceMix, areaData } = data;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={DollarSign} label="Revenue (MTD)" value={`AED ${kpis.revenueMTD.toLocaleString()}`} delta={`${kpis.revenueDelta >= 0 ? "+" : ""}${kpis.revenueDelta}%`} up={kpis.revenueDelta >= 0} />
        <Kpi icon={CalendarClock} label="Bookings (MTD)" value={String(kpis.bookingsMTD)} delta="+13%" />
        <Kpi icon={Users} label="Total customers" value={kpis.totalCustomers.toLocaleString()} delta="+8%" />
        <Kpi icon={Star} label="Avg rating" value={String(kpis.avgRating)} delta="+0.1" />
      </div>

      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Revenue &amp; bookings trend (6 months)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip contentStyle={{ background: "var(--midnight)", border: "1px solid color-mix(in srgb, var(--gold) 30%, transparent)", borderRadius: 12, color: "var(--foreground)" }} formatter={(v: number) => `AED ${v.toLocaleString()}`} />
              <Area type="monotone" dataKey="revenue" stroke="var(--gold)" strokeWidth={2.5} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Service mix</h3>
          {serviceMix.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
            <>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={serviceMix} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
                      {serviceMix.map((e: any) => <Cell key={e.name} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "var(--midnight)", border: "1px solid color-mix(in srgb, var(--gold) 30%, transparent)", borderRadius: 12, color: "var(--foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {serviceMix.map((s: any) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2">
                      <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
                      {SERVICE_LABELS[s.name] || s.name}
                    </span>
                    <span className="text-muted-foreground">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
        <Card className="rounded-2xl border-border p-5 lg:col-span-2">
          <h3 className="font-medium mb-4">Bookings by area</h3>
          {areaData.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" vertical={false} />
                  <XAxis dataKey="area" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--midnight)", border: "1px solid color-mix(in srgb, var(--gold) 30%, transparent)", borderRadius: 12, color: "var(--foreground)" }} cursor={{ fill: "rgba(212,175,55,0.08)" }} />
                  <Bar dataKey="bookings" fill="var(--midnight)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Kpi icon={Truck} label="Active fleets" value={String(kpis.activeFleets)} delta="+2" />
        <Kpi icon={DollarSign} label="Fleet MRR" value={`AED ${kpis.fleetMRR.toLocaleString()}`} delta="+18%" />
        <Kpi icon={Activity} label="Subscription MRR" value={`AED ${kpis.subMRR.toLocaleString()}`} delta="+9%" />
      </div>
    </motion.div>
  );
}
