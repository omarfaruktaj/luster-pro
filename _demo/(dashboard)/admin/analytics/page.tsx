"use client";

import { motion } from "framer-motion";
import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";

export default function AnalyticsPage() {
  const { data, loading, error, refetch } = useFetch<any>("/api/admin/stats?XTransformPort=3000");
  if (loading) return <Loading label="Loading analytics…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!data) return <EmptyState title="No data yet" desc="Marketing analytics appear once leads come in." />;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Marketing channels · leads by source</h3>
        {data.sourceData.length === 0 ? <p className="text-sm text-muted-foreground">No data</p> : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sourceData} margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.06)" vertical={false} />
                <XAxis dataKey="source" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--midnight)", border: "1px solid color-mix(in srgb, var(--gold) 30%, transparent)", borderRadius: 12, color: "var(--foreground)" }} cursor={{ fill: "rgba(212,175,55,0.08)" }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="leads" name="Leads" fill="var(--midnight)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Lead pipeline</h3>
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          {data.pipeline.map((s: any) => (
            <div key={s.stage} className="p-4 rounded-2xl bg-soft border border-border">
              <p className="text-xs text-muted-foreground">{s.stage}</p>
              <p className="font-display text-2xl font-medium mt-1">{s.count}</p>
              <p className="text-xs text-gold mt-1">{s.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}
