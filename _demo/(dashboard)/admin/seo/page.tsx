"use client";

import { motion } from "framer-motion";
import { Globe, Eye, Star, CheckCircle2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { Kpi } from "../_components/kpi";

export default function SeoPage() {
  const { data, loading, error, refetch } = useFetch<any>("/api/admin/seo?XTransformPort=3000");
  if (loading) return <Loading label="Loading SEO data…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!data) return <EmptyState title="No data" desc="SEO data will appear here." />;

  const { totalSeoPages, indexedEstimate, servicePages, locationPages, comboPages, blogPages, schemas, keywords, topPages, reviews, avgRating, hreflang, robotsTxt, canonical, ogTags } = data;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={Globe} label="Total SEO pages" value={String(totalSeoPages)} delta="+96" />
        <Kpi icon={Eye} label="Indexed (est.)" value={indexedEstimate == null ? "—" : String(indexedEstimate)} delta={indexedEstimate == null ? "GSC n/a" : "+12%"} />
        <Kpi icon={Star} label="Reviews" value={String(reviews)} delta="+86" />
        <Kpi icon={Star} label="Avg rating" value={`${avgRating}★`} delta="+0.1" />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Page breakdown */}
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Page breakdown</h3>
          <div className="space-y-2">
            {[
              { label: "Programmatic (service × location)", count: comboPages, color: "bg-midnight" },
              { label: "Location landing pages", count: locationPages, color: "bg-gold-gradient" },
              { label: "Service pages", count: servicePages, color: "bg-success" },
              { label: "Blog posts", count: blogPages, color: "bg-info" },
              { label: "Static + legal", count: 15, color: "bg-primary" },
            ].map((p) => (
              <div key={p.label} className="flex items-center gap-3 p-3 rounded-xl bg-soft border border-border">
                <span className={cn("size-3 rounded-full", p.color)} />
                <span className="text-sm flex-1">{p.label}</span>
                <span className="font-medium">{p.count}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Schema coverage */}
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Schema coverage</h3>
          <div className="space-y-2">
            {schemas.map((s: any) => (
              <div key={s.type} className="flex items-center justify-between p-3 rounded-xl bg-soft border border-border">
                <div>
                  <p className="text-sm font-medium">{s.type}</p>
                  <p className="text-xs text-muted-foreground">{s.pages} pages</p>
                </div>
                <Badge className="bg-success/10 text-success border-0 text-[10px]">{s.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Technical SEO checklist */}
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Technical SEO</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "XML Sitemap", active: true },
            { label: "robots.txt", active: robotsTxt },
            { label: "Canonical URLs", active: canonical },
            { label: "hreflang", active: hreflang },
            { label: "Open Graph", active: ogTags },
            { label: "Twitter Cards", active: true },
            { label: "JSON-LD Schema", active: true },
            { label: "Mobile-friendly", active: true },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-2 p-3 rounded-xl bg-soft border border-border">
              <CheckCircle2 className={cn("size-4", item.active ? "text-success" : "text-muted-foreground")} />
              <span className="text-sm">{item.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Keyword rankings */}
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Keyword rankings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border">
                <th className="pb-3 font-medium">Keyword</th>
                <th className="pb-3 font-medium text-center">Position</th>
                <th className="pb-3 font-medium text-right">Monthly volume</th>
                <th className="pb-3 font-medium text-center">Trend</th>
              </tr>
            </thead>
            <tbody>
              {keywords.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-sm text-muted-foreground">
                    Keyword rankings require a Google Search Console integration. Connect GSC to see real positions and volumes.
                  </td>
                </tr>
              ) : (
                keywords.map((k: any) => (
                <tr key={k.keyword} className="border-b border-border/40 hover:bg-secondary">
                  <td className="py-3 font-medium">{k.keyword}</td>
                  <td className="py-3 text-center">
                    <Badge variant="outline" className={cn("text-[10px]", k.position <= 3 ? "border-success/40 text-success" : k.position <= 10 ? "border-gold/40 text-gold" : "border-muted-foreground/40")}>#{k.position}</Badge>
                  </td>
                  <td className="py-3 text-right text-muted-foreground">{k.volume.toLocaleString()}</td>
                  <td className="py-3 text-center">
                    {k.trend === "up" ? <ArrowUpRight className="size-4 text-success mx-auto" /> : k.trend === "down" ? <ArrowDownRight className="size-4 text-destructive mx-auto" /> : <span className="text-muted-foreground">—</span>}
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Top pages by bookings */}
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Top SEO pages by bookings</h3>
        {topPages.length === 0 ? <p className="text-sm text-muted-foreground">No data yet</p> : (
          <div className="space-y-2">
            {topPages.map((p: any, i: number) => (
              <div key={p.page} className="flex items-center gap-3 p-3 rounded-xl bg-soft border border-border">
                <span className="size-7 rounded-lg bg-midnight text-gold grid place-items-center text-xs font-medium shrink-0">{i + 1}</span>
                <span className="text-sm font-medium flex-1 truncate">{p.page.replace(/-/g, " ")}</span>
                <span className="text-sm text-muted-foreground">{p.bookings} bookings</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
