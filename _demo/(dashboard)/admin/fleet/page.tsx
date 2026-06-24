"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Truck, Activity, DollarSign, Users, Plus, Trash2, X, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import type { FleetContract } from "@/lib/types";
import { Kpi } from "../_components/kpi";

type FleetStatus = "PROSPECT" | "NEGOTIATING" | "ACTIVE" | "EXPIRED";
const STATUS_OPTIONS: FleetStatus[] = ["PROSPECT", "NEGOTIATING", "ACTIVE", "EXPIRED"];
const FREQ_OPTIONS = ["WEEKLY", "BIWEEKLY", "MONTHLY"] as const;

interface AddForm {
  companyName: string;
  contactName: string;
  contactPhone: string;
  vehicleCount: string;
  serviceFrequency: string;
  monthlyValue: string;
}

const EMPTY_FORM: AddForm = {
  companyName: "",
  contactName: "",
  contactPhone: "",
  vehicleCount: "",
  serviceFrequency: "WEEKLY",
  monthlyValue: "",
};

export default function FleetPage() {
  const { data, loading, error, refetch } = useFetch<{ contracts: FleetContract[] }>(
    "/api/admin/fleet?XTransformPort=3000",
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AddForm>(EMPTY_FORM);
  const [pendingDelete, setPendingDelete] = useState<FleetContract | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const contracts = data?.contracts ?? [];
  const active = contracts.filter((c) => c.status === "ACTIVE");
  const totalVehicles = active.reduce((s, c) => s + c.vehicleCount, 0);
  const totalMRR = active.reduce((s, c) => s + c.monthlyValue, 0);

  const updateStatus = async (id: string, status: FleetStatus) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/fleet/${id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success(`Status updated to ${status}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = (c: FleetContract) => {
    setPendingDelete(c);
    setConfirmOpen(true);
  };

  const doDelete = async () => {
    if (!pendingDelete) return;
    const c = pendingDelete;
    setBusyId(c.id);
    setConfirmOpen(false);
    try {
      const res = await fetch(`/api/admin/fleet/${c.id}?XTransformPort=3000`, { method: "DELETE" });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success("Contract deleted");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete contract");
    } finally {
      setBusyId(null);
      setPendingDelete(null);
    }
  };

  const createContract = async () => {
    if (!form.companyName || !form.contactName || !form.contactPhone || !form.vehicleCount) {
      toast.error("Company, contact, phone and vehicle count are required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/fleet?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: form.companyName,
          contactName: form.contactName,
          contactPhone: form.contactPhone,
          vehicleCount: Number(form.vehicleCount),
          serviceFrequency: form.serviceFrequency,
          monthlyValue: Number(form.monthlyValue) || 0,
          status: "PROSPECT",
        }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success("Contract added");
      setForm(EMPTY_FORM);
      setAddOpen(false);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create contract");
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-4 gap-4">
        <Kpi icon={Truck} label="Total contracts" value={String(contracts.length)} />
        <Kpi icon={Activity} label="Fleet vehicles" value={totalVehicles.toLocaleString()} />
        <Kpi icon={DollarSign} label="Fleet MRR" value={`AED ${totalMRR.toLocaleString()}`} />
        <Kpi icon={Users} label="Active fleets" value={String(active.length)} />
      </div>

      <div className="flex justify-end">
        <Button
          onClick={() => setAddOpen(true)}
          className="rounded-full bg-midnight text-white h-10 gap-2"
        >
          <Plus className="size-4" /> Add contract
        </Button>
      </div>

      {loading ? (
        <Loading label="Loading fleet contracts…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : contracts.length === 0 ? (
        <EmptyState
          title="No fleet contracts"
          desc="Add a fleet contract manually or wait for fleet inquiries from the contact form."
          action={
            <Button onClick={() => setAddOpen(true)} className="rounded-full bg-midnight text-white h-10 gap-2">
              <Plus className="size-4" /> Add contract
            </Button>
          }
        />
      ) : (
        <Card className="rounded-2xl border-border p-5">
          <h3 className="font-medium mb-4">Fleet contracts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">Company</th>
                  <th className="pb-3 font-medium">Contact</th>
                  <th className="pb-3 font-medium">Vehicles</th>
                  <th className="pb-3 font-medium">Frequency</th>
                  <th className="pb-3 font-medium text-right">Monthly value</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((f) => {
                  const isBusy = busyId === f.id;
                  return (
                    <tr key={f.id} className="border-b border-border/40 hover:bg-secondary">
                      <td className="py-3 font-medium">{f.companyName}</td>
                      <td className="py-3 text-muted-foreground">
                        {f.contactName}<br />
                        <span className="text-xs">{f.contactPhone}</span>
                      </td>
                      <td className="py-3">{f.vehicleCount}</td>
                      <td className="py-3 text-muted-foreground">{f.serviceFrequency}</td>
                      <td className="py-3 text-right font-medium text-gold">AED {f.monthlyValue.toLocaleString()}</td>
                      <td className="py-3">
                        <Select
                          value={f.status}
                          onValueChange={(v) => updateStatus(f.id, v as FleetStatus)}
                          disabled={isBusy}
                        >
                          <SelectTrigger className="w-[150px] h-8 text-xs border-border" aria-label={`Status for ${f.companyName}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUS_OPTIONS.map((s) => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <span className="sr-only">{f.status}</span>
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => confirmDelete(f)}
                          disabled={isBusy}
                          aria-label={`Delete contract for ${f.companyName}`}
                        >
                          <Trash2 className="size-4" />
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

      {/* Add contract dialog */}
      <Dialog open={addOpen} onOpenChange={(o) => !o && setAddOpen(false)}>
        <DialogContent aria-describedby={undefined} className="max-w-xl w-[95vw] p-0 border-border rounded-[2rem]">
          <VisuallyHidden><DialogTitle>Add fleet contract</DialogTitle></VisuallyHidden>
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-midnight grid place-items-center"><Truck className="size-5 text-gold" /></div>
              <h2 className="font-display text-lg font-medium">Add fleet contract</h2>
            </div>
            <button onClick={() => setAddOpen(false)} className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary" aria-label="Close">
              <X className="size-4" />
            </button>
          </div>

          <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto nice-scroll">
            <div className="space-y-1.5">
              <Label>Company name *</Label>
              <Input
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                placeholder="e.g. Al Futtaim Motors"
                className="bg-soft border-border h-11"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Contact name *</Label>
                <Input
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  placeholder="e.g. Ahmed Al Marri"
                  className="bg-soft border-border h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Contact phone *</Label>
                <Input
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="+971 50 123 4567"
                  className="bg-soft border-border h-11"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Vehicle count *</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.vehicleCount}
                  onChange={(e) => setForm({ ...form, vehicleCount: e.target.value })}
                  placeholder="e.g. 25"
                  className="bg-soft border-border h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Service frequency</Label>
                <Select
                  value={form.serviceFrequency}
                  onValueChange={(v) => setForm({ ...form, serviceFrequency: v })}
                >
                  <SelectTrigger className="bg-soft border-border h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FREQ_OPTIONS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Monthly value (AED)</Label>
              <Input
                type="number"
                min={0}
                value={form.monthlyValue}
                onChange={(e) => setForm({ ...form, monthlyValue: e.target.value })}
                placeholder="e.g. 8000"
                className="bg-soft border-border h-11"
              />
            </div>
          </div>

          <div className="px-6 py-4 border-t border-border flex gap-2">
            <Button variant="ghost" onClick={() => setAddOpen(false)} className="rounded-full">Cancel</Button>
            <Button
              onClick={createContract}
              disabled={saving}
              className="ml-auto rounded-full bg-midnight text-white h-11 px-6 gap-2"
            >
              {saving ? "Saving…" : <>Add contract <CheckCircle2 className="size-4" /></>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this contract?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the fleet contract for {pendingDelete?.companyName ?? "this company"}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              className="bg-destructive text-white hover:bg-destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
