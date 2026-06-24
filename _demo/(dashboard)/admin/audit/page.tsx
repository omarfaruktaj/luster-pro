"use client";

import { motion } from "framer-motion";
import { ScrollText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";

export default function AuditPage() {
  const { data, loading, error, refetch } = useFetch<{ logs: any[] }>("/api/admin/audit?XTransformPort=3000&limit=100");
  const logs = data?.logs ?? [];
  const actionColor: Record<string, string> = {
    BOOKING_CREATED: "border-success/40 text-success",
    BOOKING_STATUS_CHANGED: "border-info/40 text-info",
    BOOKING_CANCELLED: "border-destructive/40 text-destructive",
    LOGIN: "border-muted-foreground/40 text-muted-foreground",
    LEAD_STATUS_CHANGED: "border-gold/40 text-gold",
    DATA_EXPORT: "border-primary/40 text-primary",
    ACCOUNT_DELETED: "border-destructive/40 text-destructive",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <Card className="rounded-2xl border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-medium">Audit log</h3>
            <p className="text-xs text-muted-foreground">All admin &amp; user actions, tracked for compliance.</p>
          </div>
          <Badge variant="outline" className="text-[10px]">{logs.length} entries</Badge>
        </div>
        {loading ? (
          <Loading label="Loading audit logs…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => refetch()} />
        ) : logs.length === 0 ? (
          <EmptyState title="No audit entries yet" desc="Actions will be logged here as they happen." />
        ) : (
          <div className="space-y-1.5 max-h-[600px] overflow-y-auto nice-scroll pr-1">
            {logs.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft border border-border text-sm">
                <div className="size-8 rounded-lg bg-card border border-border grid place-items-center shrink-0">
                  <ScrollText className="size-4 text-gold" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">
                    {l.action.replace(/_/g, " ")}
                    <span className="text-muted-foreground font-normal ml-2">· {l.entity}{l.entityId ? ` #${l.entityId.slice(-6)}` : ""}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(l.createdAt).toLocaleString("en", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    {l.ip ? ` · ${l.ip}` : ""}
                  </p>
                </div>
                <Badge variant="outline" className={cn("text-[10px] shrink-0", actionColor[l.action] || "border-muted-foreground/40 text-muted-foreground")}>{l.action}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
