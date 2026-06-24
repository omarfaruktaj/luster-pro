"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Tag,
  Plus,
  Pencil,
  Trash2,
  Percent,
  DollarSign,
  Activity,
  CheckCircle2,
  X,
  Ticket,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectGroup,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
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
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import { Kpi } from "../_components/kpi";

interface PromoCode {
  id: string;
  code: string;
  description: string | null;
  type: string; // percent | fixed
  value: number;
  maxUses: number;
  uses: number;
  minSubtotal: number;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
}

interface PromoForm {
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: string;
  maxUses: string;
  minSubtotal: string;
  active: boolean;
  expiresAt: string; // yyyy-mm-dd or ""
}

const EMPTY_FORM: PromoForm = {
  code: "",
  description: "",
  type: "percent",
  value: "",
  maxUses: "1000",
  minSubtotal: "0",
  active: true,
  expiresAt: "",
};

/** Convert an ISO datetime string to a yyyy-mm-dd value for <input type="date">. */
function toDateInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatValue(type: string, value: number): string {
  return type === "percent" ? `${value}%` : `AED ${value.toLocaleString()}`;
}

export default function PromosPage() {
  const { data, loading, error, refetch } = useFetch<{ promos: PromoCode[] }>(
    "/api/admin/promos?XTransformPort=3000",
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PromoCode | null>(null);
  const [form, setForm] = useState<PromoForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PromoCode | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const promos = data?.promos ?? [];
  const activePromos = promos.filter((p) => p.active);
  const totalRedemptions = promos.reduce((s, p) => s + p.uses, 0);
  const avgValue = promos.length
    ? promos.reduce((s, p) => s + p.value, 0) / promos.length
    : 0;
  const activeRate = promos.length
    ? Math.round((activePromos.length / promos.length) * 100)
    : 0;

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (p: PromoCode) => {
    setEditing(p);
    setForm({
      code: p.code,
      description: p.description ?? "",
      type: p.type === "fixed" ? "fixed" : "percent",
      value: String(p.value),
      maxUses: String(p.maxUses),
      minSubtotal: String(p.minSubtotal),
      active: p.active,
      expiresAt: toDateInput(p.expiresAt),
    });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.code || form.code.length < 3) {
      toast.error("Code must be at least 3 characters (A–Z, 0–9, hyphens).");
      return;
    }
    if (form.value === "" || Number.isNaN(Number(form.value))) {
      toast.error("Discount value is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.toUpperCase(),
        description: form.description.trim() || undefined,
        type: form.type,
        value: Number(form.value),
        maxUses: Number(form.maxUses) || 1000,
        minSubtotal: Number(form.minSubtotal) || 0,
        active: form.active,
        expiresAt: form.expiresAt || undefined,
      };
      const url = editing
        ? `/api/admin/promos/${editing.id}?XTransformPort=3000`
        : "/api/admin/promos?XTransformPort=3000";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to save promo");
      toast.success(editing ? "Promo updated" : "Promo created");
      setDialogOpen(false);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save promo");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (p: PromoCode) => {
    setBusyId(p.id);
    try {
      const res = await fetch(`/api/admin/promos/${p.id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !p.active }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to toggle promo");
      toast.success(`Promo ${!p.active ? "activated" : "deactivated"}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to toggle promo");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = (p: PromoCode) => {
    setPendingDelete(p);
    setConfirmOpen(true);
  };

  const doDelete = async () => {
    if (!pendingDelete) return;
    const p = pendingDelete;
    setBusyId(p.id);
    setConfirmOpen(false);
    try {
      const res = await fetch(`/api/admin/promos/${p.id}?XTransformPort=3000`, {
        method: "DELETE",
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to delete promo");
      toast.success("Promo deleted");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete promo");
    } finally {
      setBusyId(null);
      setPendingDelete(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <Tag className="size-5 text-gold" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">Promo Codes</h2>
            <p className="text-sm text-muted-foreground">
              Create and manage discount codes for customer bookings.
            </p>
          </div>
        </div>
        <Button
          onClick={openCreate}
          className="h-11 min-w-44 rounded-full bg-midnight text-white gap-2 self-start sm:self-auto"
        >
          <Plus className="size-4" /> Create Promo
        </Button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Kpi
          icon={Tag}
          label="Total promos"
          value={String(promos.length)}
          delta={`${activePromos.length} active`}
        />
        <Kpi
          icon={Activity}
          label="Active promos"
          value={String(activePromos.length)}
          delta={promos.length ? `${activeRate}% of fleet` : "—"}
        />
        <Kpi
          icon={Ticket}
          label="Total redemptions"
          value={totalRedemptions.toLocaleString()}
          delta={promos.length ? `${promos.length} codes` : "—"}
        />
        <Kpi
          icon={Percent}
          label="Avg discount value"
          value={promos.length ? avgValue.toFixed(1) : "—"}
          delta={promos.length ? "across all codes" : "—"}
        />
      </div>

      {/* Promo list */}
      {loading ? (
        <Loading label="Loading promo codes…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : promos.length === 0 ? (
        <EmptyState
          title="No promo codes"
          desc="Create discount codes to drive bookings, run seasonal campaigns, and reward loyal customers."
          action={
            <Button
              onClick={openCreate}
              className="h-11 rounded-full bg-midnight text-white gap-2"
            >
              <Plus className="size-4" /> Create Promo
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {promos.map((p) => {
            const isBusy = busyId === p.id;
            const pct =
              p.maxUses > 0
                ? Math.min(100, Math.round((p.uses / p.maxUses) * 100))
                : 0;
            const expired = p.expiresAt
              ? new Date(p.expiresAt) < new Date()
              : false;
            return (
              <Card
                key={p.id}
                className="rounded-2xl border-border p-5 flex flex-col gap-4"
              >
                {/* Top: code + badge + active toggle */}
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="font-mono text-base font-semibold tracking-wide text-foreground">
                        {p.code}
                      </code>
                      <Badge
                        variant="outline"
                        className={
                          p.type === "percent"
                            ? "border-gold/40 text-gold text-[10px] gap-1"
                            : "border-success/40 text-success text-[10px] gap-1"
                        }
                      >
                        {p.type === "percent" ? (
                          <Percent className="size-3" />
                        ) : (
                          <DollarSign className="size-3" />
                        )}
                        {formatValue(p.type, p.value)}
                      </Badge>
                      {expired && (
                        <Badge
                          variant="outline"
                          className="border-destructive/40 text-destructive text-[10px]"
                        >
                          Expired
                        </Badge>
                      )}
                    </div>
                    {p.description && (
                      <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2">
                        {p.description}
                      </p>
                    )}
                  </div>
                  <Switch
                    checked={p.active}
                    onCheckedChange={() => toggleActive(p)}
                    disabled={isBusy}
                    aria-label={`Toggle active for promo ${p.code}`}
                  />
                </div>

                {/* Middle: usage progress */}
                <div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                    <span>Redemptions</span>
                    <span className="font-medium text-foreground">
                      {p.uses.toLocaleString()} / {p.maxUses.toLocaleString()}
                    </span>
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full bg-secondary overflow-hidden"
                    role="progressbar"
                    aria-valuenow={p.uses}
                    aria-valuemin={0}
                    aria-valuemax={p.maxUses}
                    aria-label={`Redemptions for ${p.code}`}
                  >
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Bottom: meta + actions */}
                <div className="flex items-end justify-between gap-3 pt-3 border-t border-border/60">
                  <div className="text-xs text-muted-foreground space-y-0.5 min-w-0">
                    <p className="truncate">
                      Min subtotal:{" "}
                      <span className="text-foreground font-medium">
                        AED {p.minSubtotal.toLocaleString()}
                      </span>
                    </p>
                    <p className="truncate">
                      Expires:{" "}
                      <span
                        className={
                          expired
                            ? "text-destructive font-medium"
                            : "text-foreground font-medium"
                        }
                      >
                        {p.expiresAt
                          ? new Date(p.expiresAt).toLocaleDateString()
                          : "Never"}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-11 w-11 p-0 text-muted-foreground hover:bg-secondary hover:text-foreground"
                      onClick={() => openEdit(p)}
                      disabled={isBusy}
                      aria-label={`Edit promo ${p.code}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-11 w-11 p-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => confirmDelete(p)}
                      disabled={isBusy}
                      aria-label={`Delete promo ${p.code}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && setDialogOpen(false)}>
        <DialogContent
          aria-describedby={undefined}
          className="max-w-xl w-[95vw] p-0 border-border rounded-[2rem]"
        >
          <VisuallyHidden>
            <DialogTitle>
              {editing ? "Edit promo code" : "Create promo code"}
            </DialogTitle>
          </VisuallyHidden>
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-midnight grid place-items-center">
                <Tag className="size-5 text-gold" />
              </div>
              <h2 className="font-display text-lg font-medium">
                {editing ? "Edit promo code" : "Create promo code"}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary"
              aria-label="Close dialog"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="px-6 py-5 max-h-[70vh] overflow-y-auto nice-scroll">
            <FieldGroup>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="promo-code">Code</FieldLabel>
                  <Input
                    id="promo-code"
                    value={form.code}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        code: e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9-]/g, ""),
                      })
                    }
                    placeholder="SUMMER20"
                    className="bg-soft border-border h-11 font-mono uppercase tracking-wide"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={40}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="promo-type">Discount type</FieldLabel>
                  <Select
                    value={form.type}
                    onValueChange={(v) =>
                      setForm({ ...form, type: v as "percent" | "fixed" })
                    }
                  >
                    <SelectTrigger
                      id="promo-type"
                      className="bg-soft border-border h-11 w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="percent">
                          <Percent className="size-3.5 mr-1 inline" />
                          Percentage (%)
                        </SelectItem>
                        <SelectItem value="fixed">
                          <DollarSign className="size-3.5 mr-1 inline" />
                          Fixed amount (AED)
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="promo-value">
                    {form.type === "percent"
                      ? "Discount (%)"
                      : "Discount (AED)"}
                  </FieldLabel>
                  <Input
                    id="promo-value"
                    type="number"
                    min={0}
                    step={form.type === "percent" ? 1 : 0.01}
                    value={form.value}
                    onChange={(e) =>
                      setForm({ ...form, value: e.target.value })
                    }
                    placeholder={form.type === "percent" ? "20" : "50"}
                    className="bg-soft border-border h-11"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="promo-max-uses">Max uses</FieldLabel>
                  <Input
                    id="promo-max-uses"
                    type="number"
                    min={1}
                    value={form.maxUses}
                    onChange={(e) =>
                      setForm({ ...form, maxUses: e.target.value })
                    }
                    placeholder="1000"
                    className="bg-soft border-border h-11"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="promo-min-subtotal">
                    Min subtotal (AED)
                  </FieldLabel>
                  <Input
                    id="promo-min-subtotal"
                    type="number"
                    min={0}
                    step={0.01}
                    value={form.minSubtotal}
                    onChange={(e) =>
                      setForm({ ...form, minSubtotal: e.target.value })
                    }
                    placeholder="0"
                    className="bg-soft border-border h-11"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="promo-expires">Expires at</FieldLabel>
                  <Input
                    id="promo-expires"
                    type="date"
                    value={form.expiresAt}
                    onChange={(e) =>
                      setForm({ ...form, expiresAt: e.target.value })
                    }
                    className="bg-soft border-border h-11"
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor="promo-description">
                  Description (optional)
                </FieldLabel>
                <Input
                  id="promo-description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Summer sale — 20% off premium washes"
                  maxLength={200}
                  className="bg-soft border-border h-11"
                />
              </Field>

              <div className="flex items-center justify-between rounded-xl bg-soft border border-border p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium">Active</p>
                  <p className="text-xs text-muted-foreground">
                    Inactive codes cannot be redeemed at checkout.
                  </p>
                </div>
                <Switch
                  checked={form.active}
                  onCheckedChange={(v) => setForm({ ...form, active: v })}
                  aria-label="Promo active"
                />
              </div>
            </FieldGroup>
          </div>

          <div className="px-6 py-4 border-t border-border flex gap-2">
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              className="rounded-full h-11"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving}
              className="ml-auto rounded-full bg-midnight text-white h-11 px-6 gap-2"
            >
              {saving ? (
                <>
                  <Spinner className="size-4" /> Saving…
                </>
              ) : (
                <>
                  {editing ? "Save changes" : "Create promo"}
                  <CheckCircle2 className="size-4" />
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this promo code?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the promo code{" "}
              <span className="font-mono font-medium text-foreground">
                {pendingDelete?.code ?? ""}
              </span>{" "}
              and its redemption history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setPendingDelete(null)}>
              Cancel
            </AlertDialogCancel>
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
