"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Star, Users, Activity, Check, X, Trash2, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFetch, useInvalidate } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Review } from "@/lib/types";
import { Kpi } from "../_components/kpi";

export default function ReviewsPage() {
  const { data, loading, error, refetch } = useFetch<{ reviews: Review[] }>(
    "/api/admin/reviews?XTransformPort=3000",
  );
  const invalidate = useInvalidate();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // Mutation: approve/reject a review
  const approvalMutation = useMutation({
    mutationFn: async ({ id, approved }: { id: string; approved: boolean }) => {
      const res = await fetch(`/api/admin/reviews/${id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      if (!res.ok) throw new Error("Failed");
      return { id, approved };
    },
    onSuccess: (_data, variables) => {
      toast.success(variables.approved ? "Review approved & published" : "Review rejected");
      invalidate("/api/admin/reviews");
    },
    onError: () => toast.error("Failed to update review"),
  });

  const reviews = data?.reviews ?? [];
  const approved = reviews.filter((r) => r.approved);
  const avg = approved.length ? approved.reduce((s, r) => s + r.rating, 0) / approved.length : 0;
  const pending = reviews.filter((r) => !r.approved).length;

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === reviews.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(reviews.map((r) => r.id)));
    }
  };

  const setApproval = async (r: Review, approved: boolean) => {
    setBusyId(r.id);
    approvalMutation.mutate(
      { id: r.id, approved },
      { onSettled: () => setBusyId(null) },
    );
  };

  const confirmDelete = (r: Review) => {
    setPendingDelete(r);
    setConfirmOpen(true);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/admin/reviews/${id}?XTransformPort=3000`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      return id;
    },
    onSuccess: () => {
      toast.success("Review deleted");
      invalidate("/api/admin/reviews");
    },
    onError: () => toast.error("Failed to delete review"),
  });

  const doDelete = async () => {
    if (!pendingDelete) return;
    const r = pendingDelete;
    setBusyId(r.id);
    setConfirmOpen(false);
    deleteMutation.mutate(r.id, {
      onSettled: () => {
        setBusyId(null);
        setPendingDelete(null);
      },
    });
  };

  // Bulk approve all selected reviews
  const bulkApprove = async () => {
    setBulkBusy(true);
    const ids = Array.from(selected);
    let success = 0;
    for (const id of ids) {
      try {
        const res = await fetch(`/api/admin/reviews/${id}?XTransformPort=3000`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ approved: true }),
        });
        if (res.ok) success++;
      } catch { /* continue */ }
    }
    toast.success(`${success} review${success !== 1 ? "s" : ""} approved`);
    setSelected(new Set());
    setBulkBusy(false);
    refetch();
  };

  // Bulk delete all selected reviews
  const bulkDelete = async () => {
    setBulkBusy(true);
    const ids = Array.from(selected);
    let success = 0;
    for (const id of ids) {
      try {
        const res = await fetch(`/api/admin/reviews/${id}?XTransformPort=3000`, { method: "DELETE" });
        if (res.ok) success++;
      } catch { /* continue */ }
    }
    toast.success(`${success} review${success !== 1 ? "s" : ""} deleted`);
    setSelected(new Set());
    setBulkDeleteOpen(false);
    setBulkBusy(false);
    refetch();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Kpi icon={Star} label="Avg rating" value={avg.toFixed(1)} delta={reviews.length ? "+0.1" : "—"} />
        <Kpi icon={Users} label="Total reviews" value={String(reviews.length)} delta={`${pending} pending`} />
        <Kpi icon={Activity} label="5-star reviews" value={String(reviews.filter((r) => r.rating === 5).length)} delta={reviews.length ? `${Math.round((reviews.filter((r) => r.rating === 5).length / reviews.length) * 100)}%` : "—"} />
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-midnight text-white">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <div className="flex-1" />
          <Button size="sm" variant="outline" className="rounded-full gap-1.5 border-white/20 text-white hover:bg-white/10" onClick={bulkApprove} disabled={bulkBusy}>
            {bulkBusy ? <Spinner className="size-3.5" /> : <Check className="size-3.5" />} Approve all
          </Button>
          <Button size="sm" variant="outline" className="rounded-full gap-1.5 border-destructive/40 text-destructive hover:bg-destructive hover:text-white" onClick={() => setBulkDeleteOpen(true)} disabled={bulkBusy}>
            <Trash2 className="size-3.5" /> Delete all
          </Button>
          <Button size="sm" variant="ghost" className="rounded-full text-white/70 hover:text-white" onClick={() => setSelected(new Set())}>
            Clear
          </Button>
        </div>
      )}

      {loading ? (
        <Loading label="Loading reviews…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : reviews.length === 0 ? (
        <EmptyState title="No reviews" desc="Customer reviews will appear here for moderation." />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Customer reviews</h3>
            <div className="flex items-center gap-2">
              <Checkbox checked={selected.size === reviews.length && reviews.length > 0} onCheckedChange={toggleSelectAll} aria-label="Select all reviews" />
              <span className="text-xs text-muted-foreground">Select all</span>
            </div>
          </div>
          <div className="space-y-3 max-h-[600px] overflow-y-auto nice-scroll pr-2">
            {reviews.map((r) => {
              const isBusy = busyId === r.id;
              return (
                <div
                  key={r.id}
                  className={cn(
                    "p-4 rounded-xl bg-soft border border-border flex items-start gap-3",
                    !r.approved && "border-gold/40 bg-gold/5",
                  )}
                >
                  <Checkbox checked={selected.has(r.id)} onCheckedChange={() => toggleSelect(r.id)} aria-label={`Select review by ${r.authorName}`} className="mt-1" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2 gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-medium text-sm truncate">{r.authorName}</span>
                        <span className="text-xs text-muted-foreground truncate">{r.area}</span>
                        {r.approved ? (
                          <Badge variant="outline" className="border-success/40 text-success text-[10px] shrink-0">
                            <CheckCircle2 className="size-3 mr-1" /> Approved
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="border-gold/40 text-gold text-[10px] shrink-0">
                            Pending
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <div className="flex mr-2">{[...Array(r.rating)].map((_, j) => <Star key={j} className="size-3.5 text-gold" fill="currentColor" />)}</div>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-success hover:bg-success/10" onClick={() => setApproval(r, true)} disabled={isBusy || r.approved} aria-label="Approve review">
                          <Check className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-gold hover:bg-gold/10" onClick={() => setApproval(r, false)} disabled={isBusy || !r.approved} aria-label="Reject review">
                          <X className="size-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" onClick={() => confirmDelete(r)} disabled={isBusy} aria-label="Delete review">
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">&ldquo;{r.comment}&rdquo;</p>
                    {r.area && <p className="text-xs text-gold mt-2">Area: {r.area}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Single delete confirmation */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the review by {pendingDelete?.authorName ?? "this author"}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={doDelete} className="bg-destructive text-white hover:bg-destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={(o) => !bulkBusy && setBulkDeleteOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selected.size} review{selected.size !== 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected reviews. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={bulkDelete} disabled={bulkBusy} className="bg-destructive text-white hover:bg-destructive">
              {bulkBusy ? <Spinner className="size-4" /> : "Delete all"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
