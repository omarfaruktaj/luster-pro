"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trash2, ChevronDown, Download } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Lead } from "@/lib/types";

function exportLeadsToCSV(leads: Lead[], filename: string) {
  const headers = ["Name", "Email", "Phone", "Source", "Type", "Interest", "Status", "Score", "Message", "Created"];
  const rows = leads.map((l) => [l.name, l.email || "", l.phone, l.source, l.type, l.interest || "", l.status, l.score, l.message || "", new Date(l.createdAt).toLocaleDateString()]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success(`Exported ${leads.length} lead${leads.length !== 1 ? "s" : ""} to CSV`);
}

const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "NEGOTIATING", "WON", "LOST"] as const;

export default function LeadsPage() {
  const [status, setStatus] = useState("ALL");
  const { data, loading, error, refetch } = useFetch<{ items?: Lead[]; leads?: Lead[]; total?: number; totalPages?: number }>(`/api/admin/leads?XTransformPort=3000&status=${status}`);
  const [updating, setUpdating] = useState<string | null>(null);
  const leads = data?.items ?? data?.leads ?? [];

  // Bulk state
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkStatus, setBulkStatus] = useState<string | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === leads.length) setSelected(new Set());
    else setSelected(new Set(leads.map((l) => l.id)));
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await fetch("/api/admin/leads?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Lead moved to ${newStatus}`);
      refetch();
    } catch {
      toast.error("Failed to update");
    } finally {
      setUpdating(null);
    }
  };

  // Bulk status update — loop through selected leads
  const bulkUpdateStatus = async (newStatus: string) => {
    setBulkBusy(true);
    const ids = Array.from(selected);
    let success = 0;
    for (const id of ids) {
      try {
        const res = await fetch("/api/admin/leads?XTransformPort=3000", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status: newStatus }),
        });
        if (res.ok) success++;
      } catch { /* continue */ }
    }
    toast.success(`${success} lead${success !== 1 ? "s" : ""} moved to ${newStatus}`);
    setSelected(new Set());
    setBulkStatus(null);
    setBulkBusy(false);
    refetch();
  };

  // Bulk delete — loop through selected leads (uses individual DELETE if available)
  const bulkDelete = async () => {
    setBulkBusy(true);
    const ids = Array.from(selected);
    let success = 0;
    for (const id of ids) {
      try {
        // Leads don't have a [id] DELETE endpoint, so we patch status to LOST as a soft-delete
        const res = await fetch("/api/admin/leads?XTransformPort=3000", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, status: "LOST" }),
        });
        if (res.ok) success++;
      } catch { /* continue */ }
    }
    toast.success(`${success} lead${success !== 1 ? "s" : ""} marked as lost`);
    setSelected(new Set());
    setBulkDeleteOpen(false);
    setBulkBusy(false);
    refetch();
  };

  const statusColor: Record<string, string> = {
    WON: "border-success/40 text-success",
    QUALIFIED: "border-gold/40 text-gold",
    CONTACTED: "border-info/40 text-info",
    NEW: "border-muted-foreground/40 text-muted-foreground",
    NEGOTIATING: "border-primary/40 text-primary",
    LOST: "border-destructive/40 text-destructive",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[160px] border-border h-10"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All stages</SelectItem>
            <SelectItem value="NEW">New</SelectItem>
            <SelectItem value="CONTACTED">Contacted</SelectItem>
            <SelectItem value="QUALIFIED">Qualified</SelectItem>
            <SelectItem value="NEGOTIATING">Negotiating</SelectItem>
            <SelectItem value="WON">Won</SelectItem>
            <SelectItem value="LOST">Lost</SelectItem>
          </SelectContent>
        </Select>

        {/* Bulk action bar */}
        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{selected.size} selected</span>
            <Select value={bulkStatus ?? ""} onValueChange={(v) => { setBulkStatus(v); bulkUpdateStatus(v); }} disabled={bulkBusy}>
              <SelectTrigger className="w-[140px] h-9 text-xs border-border">
                {bulkBusy ? <Spinner className="size-3.5" /> : <><SelectValue placeholder="Move to…" /></>}
              </SelectTrigger>
              <SelectContent>
                {LEAD_STATUSES.filter((s) => s !== "LOST").map((s) => (
                  <SelectItem key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button size="sm" variant="outline" className="rounded-full gap-1.5 border-destructive/40 text-destructive hover:bg-destructive hover:text-white" onClick={() => setBulkDeleteOpen(true)} disabled={bulkBusy}>
              <Trash2 className="size-3.5" /> Mark lost
            </Button>
            <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setSelected(new Set())} disabled={bulkBusy}>
              Clear
            </Button>
            <Button size="sm" variant="outline" className="rounded-full gap-1.5" onClick={() => exportLeadsToCSV(leads.filter((l) => selected.has(l.id)), `lustre-leads-selected-${new Date().toISOString().slice(0, 10)}.csv`)} disabled={bulkBusy}>
              <Download className="size-3.5" /> Export selected
            </Button>
          </div>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <Button size="sm" variant="outline" className="rounded-full gap-1.5" onClick={() => exportLeadsToCSV(leads, `lustre-leads-${new Date().toISOString().slice(0, 10)}.csv`)}>
            <Download className="size-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading leads…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : leads.length === 0 ? (
        <EmptyState title="No leads" desc="Leads from bookings and contact form appear here." />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted-foreground">{leads.length} lead{leads.length !== 1 ? "s" : ""}</span>
            <div className="flex items-center gap-2">
              <Checkbox checked={selected.size === leads.length && leads.length > 0} onCheckedChange={toggleSelectAll} aria-label="Select all leads" />
              <span className="text-xs text-muted-foreground">Select all</span>
            </div>
          </div>
          <div className="space-y-2">
            {leads.map((l) => (
              <div key={l.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary">
                <Checkbox checked={selected.has(l.id)} onCheckedChange={() => toggleSelect(l.id)} aria-label={`Select lead ${l.name}`} />
                <div className="size-10 rounded-full bg-midnight text-gold grid place-items-center font-medium text-sm shrink-0">
                  {(l.name || "?").split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/admin/leads/${l.id}`} className="font-medium truncate hover:text-gold transition-colors">{l.name}</Link>
                  <p className="text-xs text-muted-foreground truncate">{l.phone} · {l.interest || "—"}</p>
                  {l.message && <p className="text-xs text-muted-foreground/70 truncate mt-0.5">💬 {l.message}</p>}
                </div>
                <div className="hidden md:flex gap-1.5">
                  <Badge variant="outline" className="text-[10px]">{l.source}</Badge>
                  <Badge variant="outline" className="text-[10px]">{l.type}</Badge>
                </div>
                <div className="text-center w-12">
                  <p className="text-[10px] text-muted-foreground">Score</p>
                  <p className={cn("font-medium", l.score >= 85 ? "text-success" : l.score >= 75 ? "text-gold" : "text-muted-foreground")}>{l.score}</p>
                </div>
                <Select disabled={updating === l.id} value={l.status} onValueChange={(v) => updateStatus(l.id, v)}>
                  <SelectTrigger className="w-[120px] h-8 text-xs border-border"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {LEAD_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={(o) => !bulkBusy && setBulkDeleteOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark {selected.size} lead{selected.size !== 1 ? "s" : ""} as lost?</AlertDialogTitle>
            <AlertDialogDescription>
              This will move the selected leads to the "Lost" stage. You can still see them by filtering for "Lost".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={bulkDelete} disabled={bulkBusy} className="bg-destructive text-white hover:bg-destructive">
              {bulkBusy ? <Spinner className="size-4" /> : "Mark as lost"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
