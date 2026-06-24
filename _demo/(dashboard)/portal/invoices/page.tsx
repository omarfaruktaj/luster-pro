"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Booking } from "@/lib/types";
import { SERVICE_LABELS } from "../_components/constants";

export default function InvoicesPage() {
  const { data, loading, error, refetch } = useFetch<{ bookings: Booking[] }>("/api/bookings?XTransformPort=3000");
  const bookings = (data?.bookings ?? []).filter((b) => b.paymentStatus === "PAID" || b.status === "COMPLETED");
  if (loading) return <Loading label="Loading invoices…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (bookings.length === 0) return <EmptyState title="No invoices yet" desc="Invoices for completed and paid bookings appear here." />;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Invoice history</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground border-b border-border"><th className="pb-3 font-medium">Invoice #</th><th className="pb-3 font-medium">Date</th><th className="pb-3 font-medium">Service</th><th className="pb-3 font-medium text-right">Amount</th><th className="pb-3 font-medium text-right">Status</th><th className="pb-3"></th></tr></thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-border/40 hover:bg-secondary">
                  <td className="py-3 font-mono text-xs">INV-{b.reference}</td>
                  <td className="py-3 text-muted-foreground">{new Date(b.scheduledAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td className="py-3">{SERVICE_LABELS[b.serviceName] || b.serviceName}</td>
                  <td className="py-3 text-right font-medium">AED {b.total}</td>
                  <td className="py-3 text-right"><Badge className={cn("border-0", b.paymentStatus === "PAID" ? "bg-success/10 text-success" : "bg-gold/15 text-gold")}>{b.paymentStatus}</Badge></td>
                  <td className="py-3 text-right"><a href={`/api/invoices/${b.id}?XTransformPort=3000`} target="_blank" rel="noopener"><Button size="sm" variant="ghost" className="text-xs h-7">View</Button></a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
