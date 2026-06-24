"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, Trash2, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFetch, useInvalidate } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { SERVICE_LABELS, type AdminBooking } from "../_components/constants";

interface PaginatedBookings {
  items: AdminBooking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function BookingsPage() {
  const [status, setStatus] = useState("ALL");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const url = `/api/admin/bookings?XTransformPort=3000&status=${status}&page=${page}&limit=20${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  const { data, loading, error, refetch } = useFetch<PaginatedBookings>(url);
  const invalidate = useInvalidate();
  const queryClient = useQueryClient();
  const [updating, setUpdating] = useState<string | null>(null);
  const bookings = data?.items ?? [];

  // Optimistic status update mutation
  const statusMutation = useMutation({
    mutationFn: async ({ id, status: newStatus }: { id: string; status: string }) => {
      const res = await fetch("/api/admin/bookings?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed");
      return { id, status: newStatus };
    },
    onMutate: async ({ id, status: newStatus }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["fetch"] });
      // Snapshot previous data
      const previousData = queryClient.getQueriesData<PaginatedBookings>({ queryKey: ["fetch"] });
      // Optimistically update all cached booking lists
      queryClient.setQueriesData({ queryKey: ["fetch"] }, (old: unknown) => {
        const oldData = old as PaginatedBookings | undefined;
        if (!oldData?.items) return old;
        return {
          ...oldData,
          items: oldData.items.map((b: AdminBooking) => b.id === id ? { ...b, status: newStatus } : b),
        } as PaginatedBookings;
      });
      return { previousData };
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context?.previousData) {
        context.previousData.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
      toast.error("Failed to update booking status");
    },
    onSuccess: (_data, variables) => {
      toast.success(`Booking marked ${variables.status}`);
    },
    onSettled: () => {
      invalidate("/api/admin/bookings");
    },
  });

  const toggleSelect = (id: string) => {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === bookings.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(bookings.map((b) => b.id)));
    }
  };

  const bulkDelete = async () => {
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/bookings/bulk?XTransformPort=3000", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selected) }),
      });
      if (!res.ok) throw new Error();
      const d = await res.json();
      toast.success(`${d.deleted} booking${d.deleted !== 1 ? "s" : ""} deleted`);
      setSelected(new Set());
      setBulkOpen(false);
      refetch();
    } catch {
      toast.error("Failed to delete bookings");
    } finally {
      setBulkBusy(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    statusMutation.mutate(
      { id, status: newStatus },
      { onSettled: () => setUpdating(null) },
    );
  };

  const statusColor: Record<string, string> = {
    CONFIRMED: "border-gold/40 text-gold",
    COMPLETED: "border-success/40 text-success",
    IN_PROGRESS: "border-info/40 text-info",
    PENDING: "border-muted-foreground/40 text-muted-foreground",
    CANCELLED: "border-destructive/40 text-destructive",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search reference, customer, service…" className="pl-10 border-border h-10" />
        </div>
        <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
          <SelectTrigger className="w-[160px] border-border h-10"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        {selected.size > 0 && (
          <Button variant="destructive" size="sm" className="gap-2 rounded-full" onClick={() => setBulkOpen(true)}>
            <Trash2 className="size-3.5" /> Delete ({selected.size})
          </Button>
        )}
        <Button variant="outline" size="sm" asChild className="gap-2 rounded-full shrink-0">
          <Link href="/admin/bookings/calendar">
            <Calendar className="size-3.5" /> Calendar View
          </Link>
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <Loading label="Loading bookings…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings found" desc="Try a different filter or search query." />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 w-8">
                    <Checkbox checked={selected.size === bookings.length && bookings.length > 0} onCheckedChange={toggleSelectAll} aria-label="Select all" />
                  </th>
                  <th className="pb-3 font-medium">Reference</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Service</th>
                  <th className="pb-3 font-medium hidden md:table-cell">Area</th>
                  <th className="pb-3 font-medium hidden sm:table-cell">Time</th>
                  <th className="pb-3 font-medium text-right">Total</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="border-b border-border/40 hover:bg-secondary">
                    <td className="py-3">
                      <Checkbox checked={selected.has(b.id)} onCheckedChange={() => toggleSelect(b.id)} aria-label={`Select booking ${b.reference}`} />
                    </td>
                    <td className="py-3 font-mono text-xs">
                      <Link href={`/admin/bookings/${b.id}`} className="text-gold hover:underline">{b.reference}</Link>
                    </td>
                    <td className="py-3 font-medium">{b.customer?.name || "Guest"}</td>
                    <td className="py-3 text-muted-foreground">{SERVICE_LABELS[b.serviceName] || b.serviceName}</td>
                    <td className="py-3 text-muted-foreground capitalize hidden md:table-cell">{(b.area || "—").replace(/-/g, " ")}</td>
                    <td className="py-3 text-muted-foreground text-xs hidden sm:table-cell">{new Date(b.scheduledAt).toLocaleDateString("en", { day: "numeric", month: "short" })}</td>
                    <td className="py-3 text-right font-medium">AED {b.total}</td>
                    <td className="py-3"><Badge variant="outline" className={cn("text-[10px]", statusColor[b.status])}>{b.status}</Badge></td>
                    <td className="py-3 text-right">
                      <Select disabled={updating === b.id} value={b.status} onValueChange={(v) => updateStatus(b.id, v)}>
                        <SelectTrigger className="w-[130px] h-8 text-xs border-border"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                          <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                          <SelectItem value="COMPLETED">Completed</SelectItem>
                          <SelectItem value="CANCELLED">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination footer */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Showing {bookings.length > 0 ? (page - 1) * 20 + 1 : 0}–{(page - 1) * 20 + bookings.length} of {data?.total ?? 0}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="gap-1 rounded-full">
                <ChevronLeft className="size-3.5" /> Prev
              </Button>
              <span className="text-xs text-muted-foreground px-2">Page {page} of {data?.totalPages ?? 1}</span>
              <Button variant="outline" size="sm" disabled={page >= (data?.totalPages ?? 1)} onClick={() => setPage((p) => p + 1)} className="gap-1 rounded-full">
                Next <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Bulk delete confirmation */}
      <AlertDialog open={bulkOpen} onOpenChange={(o) => !bulkBusy && setBulkOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selected.size} booking{selected.size !== 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the selected bookings. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={bulkDelete} disabled={bulkBusy} className="bg-destructive text-white hover:bg-destructive/90">
              {bulkBusy ? <Spinner className="size-4" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
