"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Users, DollarSign, CalendarClock, Star, Search, Download, Trash2, ShieldOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import { Kpi } from "../_components/kpi";

/** Customer shape returned by /api/admin/customers (enriched with booking stats). */
export type AdminCustomer = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN" | "FLEET_MANAGER";
  status: "ACTIVE" | "SUSPENDED" | "BANNED";
  loyaltyPoints: number;
  referralCode?: string | null;
  bookingCount: number;
  totalSpent: number;
  createdAt: string;
};

type RoleOption = AdminCustomer["role"];
const ROLE_OPTIONS: RoleOption[] = ["CUSTOMER", "ADMIN", "FLEET_MANAGER"];

export default function CustomersPage() {
  const [q, setQ] = useState("");
  const url = `/api/admin/customers?XTransformPort=3000${q ? `&q=${encodeURIComponent(q)}` : ""}`;
  const { data, loading, error, refetch } = useFetch<{ items?: AdminCustomer[]; customers?: AdminCustomer[]; total?: number; totalPages?: number }>(url);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingAnon, setPendingAnon] = useState<AdminCustomer | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [anonLoyalty, setAnonLoyalty] = useState("");

  // Support both paginated ({ items }) and legacy ({ customers }) response shapes
  const customers = data?.items ?? data?.customers ?? [];

  const updateRole = async (c: AdminCustomer, role: RoleOption) => {
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/customers/${c.id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success(`${c.name || c.email} is now ${role}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update role");
    } finally {
      setBusyId(null);
    }
  };

  const updateStatus = async (c: AdminCustomer, status: "ACTIVE" | "SUSPENDED" | "BANNED") => {
    setBusyId(c.id);
    try {
      const res = await fetch(`/api/admin/customers/${c.id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success(`${c.name || c.email} is now ${status.toLowerCase()}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  const startAnonymise = (c: AdminCustomer) => {
    setPendingAnon(c);
    setAnonLoyalty("");
    setConfirmOpen(true);
  };

  const doAnonymise = async () => {
    if (!pendingAnon) return;
    const c = pendingAnon;
    setBusyId(c.id);
    setConfirmOpen(false);
    try {
      // Optional: zero out loyalty points first if requested
      if (anonLoyalty !== "" && Number(anonLoyalty) >= 0) {
        const patchRes = await fetch(`/api/admin/customers/${c.id}?XTransformPort=3000`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ loyaltyPoints: Number(anonLoyalty) }),
        });
        const pd = await patchRes.json().catch(() => null);
        if (!patchRes.ok) throw new Error(pd?.error || "Failed");
      }
      const res = await fetch(`/api/admin/customers/${c.id}?XTransformPort=3000`, { method: "DELETE" });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success("Customer anonymised (GDPR)");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to anonymise customer");
    } finally {
      setBusyId(null);
      setPendingAnon(null);
      setAnonLoyalty("");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email, phone…" className="pl-10 border-border h-10" />
        </div>
        <Button
          variant="outline"
          className="rounded-full gap-2 border-border"
          aria-label="Export customers to CSV"
          onClick={() => {
            const headers = ["Name", "Email", "Phone", "Role", "Bookings", "Total Spent", "Loyalty Points", "Joined"];
            const rows = customers.map((c) => [c.name || "", c.email, c.phone || "", c.role, c.bookingCount, c.totalSpent, c.loyaltyPoints, new Date(c.createdAt).toLocaleDateString()]);
            const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `lustre-customers-${new Date().toISOString().slice(0, 10)}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success("Customers exported to CSV");
          }}
        >
          <Download className="size-4" /> Export
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid sm:grid-cols-4 gap-4">
        <Kpi icon={Users} label="Total customers" value={String(data?.total ?? customers.length)} delta="+8%" />
        <Kpi icon={DollarSign} label="Avg LTV (page)" value={`AED ${customers.length ? Math.round(customers.reduce((s, c) => s + c.totalSpent, 0) / customers.length) : 0}`} />
        <Kpi icon={CalendarClock} label="Bookings (page)" value={String(customers.reduce((s, c) => s + c.bookingCount, 0))} />
        <Kpi icon={Star} label="With loyalty" value={String(customers.filter((c) => c.loyaltyPoints > 0).length)} />
      </div>

      {loading ? (
        <Loading label="Loading customers…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : customers.length === 0 ? (
        <EmptyState title="No customers found" desc="Try a different search." />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-center">Bookings</th>
                  <th className="pb-3 font-medium text-right">Total Spent</th>
                  <th className="pb-3 font-medium text-center">Loyalty</th>
                  <th className="pb-3 font-medium">Joined</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => {
                  const isBusy = busyId === c.id;
                  return (
                    <tr key={c.id} className="border-b border-border/40 hover:bg-secondary">
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="size-9 rounded-full bg-midnight text-gold grid place-items-center text-xs font-medium shrink-0">{(c.name || c.email).charAt(0).toUpperCase()}</div>
                          <Link href={`/admin/customers/${c.id}`} className="font-medium hover:text-gold transition-colors">{c.name || "Unknown"}</Link>
                        </div>
                      </td>
                      <td className="py-3 text-muted-foreground">
                        <div className="truncate max-w-[180px]">{c.email}</div>
                        <div className="text-xs">{c.phone || "—"}</div>
                      </td>
                      <td className="py-3">
                        <Select
                          value={c.role}
                          onValueChange={(v) => updateRole(c, v as RoleOption)}
                          disabled={isBusy}
                        >
                          <SelectTrigger className="w-[160px] h-8 text-xs border-border" aria-label={`Role for ${c.name || c.email}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLE_OPTIONS.map((r) => (
                              <SelectItem key={r} value={r}>
                                {r === "FLEET_MANAGER" ? "Fleet Manager" : r.charAt(0) + r.slice(1).toLowerCase()}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-3">
                        <Select
                          value={c.status}
                          onValueChange={(v) => updateStatus(c, v as "ACTIVE" | "SUSPENDED" | "BANNED")}
                          disabled={isBusy}
                        >
                          <SelectTrigger className="w-[130px] h-8 text-xs border-border" aria-label={`Status for ${c.name || c.email}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ACTIVE">Active</SelectItem>
                            <SelectItem value="SUSPENDED">Suspended</SelectItem>
                            <SelectItem value="BANNED">Banned</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-3 text-center">{c.bookingCount}</td>
                      <td className="py-3 text-right font-medium">AED {c.totalSpent.toLocaleString()}</td>
                      <td className="py-3 text-center">
                        <Badge className="bg-gold/15 text-gold border-0 text-[10px]">{c.loyaltyPoints} pts</Badge>
                      </td>
                      <td className="py-3 text-muted-foreground text-xs">{new Date(c.createdAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => startAnonymise(c)}
                          disabled={isBusy}
                          aria-label={`Anonymise ${c.name || c.email}`}
                        >
                          <ShieldOff className="size-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anonymise this customer?</AlertDialogTitle>
            <AlertDialogDescription>
              GDPR anonymisation will scrub the name, email, phone, password and referral code for
              {" "}{(pendingAnon?.name || pendingAnon?.email) ?? "this customer"}. Bookings and audit records are
              retained for accounting, but the customer can no longer log in. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="anon-loyalty">Set loyalty points to (optional, defaults to keep current)</Label>
            <Input
              id="anon-loyalty"
              type="number"
              min={0}
              value={anonLoyalty}
              onChange={(e) => setAnonLoyalty(e.target.value)}
              placeholder={`${pendingAnon?.loyaltyPoints ?? 0}`}
              className="bg-soft border-border h-10"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => { setPendingAnon(null); setAnonLoyalty(""); }}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={doAnonymise}
              className="bg-destructive text-white hover:bg-destructive gap-2"
            >
              <Trash2 className="size-4" /> Anonymise
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
