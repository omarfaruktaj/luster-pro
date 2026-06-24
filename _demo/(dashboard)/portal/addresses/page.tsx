"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin, Plus, Pencil, Trash2, Star, Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface SavedAddress {
  id: string;
  label: string;
  address: string;
  area?: string | null;
  isDefault: boolean;
  createdAt: string;
}

interface AddressForm {
  label: string;
  address: string;
  area: string;
  isDefault: boolean;
}

const EMPTY_FORM: AddressForm = { label: "", address: "", area: "", isDefault: false };

export default function AddressesPage() {
  const { data, loading, error, refetch } = useFetch<{ addresses: SavedAddress[] }>(
    "/api/addresses?XTransformPort=3000",
  );
  const addresses = data?.addresses ?? [];

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SavedAddress | null>(null);
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SavedAddress | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (a: SavedAddress) => {
    setEditing(a);
    setForm({
      label: a.label,
      address: a.address,
      area: a.area ?? "",
      isDefault: a.isDefault,
    });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setDialogOpen(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/addresses/${editing.id}?XTransformPort=3000`
        : "/api/addresses?XTransformPort=3000";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to save address");
      toast.success(editing ? "Address updated" : "Address added");
      setDialogOpen(false);
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save address");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/addresses/${deleteTarget.id}?XTransformPort=3000`,
        { method: "DELETE" },
      );
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to delete address");
      toast.success("Address removed");
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete address");
    } finally {
      setDeleting(false);
    }
  };

  const setDefault = async (a: SavedAddress) => {
    setBusyId(a.id);
    try {
      const res = await fetch(`/api/addresses/${a.id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to set default");
      toast.success("Default address updated");
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to set default");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex justify-end">
        <Button
          onClick={openAdd}
          variant="outline"
          className="rounded-full border-midnight hover:bg-midnight hover:text-white gap-2"
        >
          <Plus className="size-4" /> Add address
        </Button>
      </div>

      {loading ? (
        <Loading label="Loading addresses…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : addresses.length === 0 ? (
        <EmptyState
          title="No saved addresses"
          desc="Add your home, office, or other locations to book services faster."
          action={
            <Button onClick={openAdd} className="rounded-full bg-midnight text-white">
              Add address
            </Button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((a) => {
            const isBusy = busyId === a.id;
            return (
              <Card
                key={a.id}
                className={cn(
                  "rounded-2xl border-border p-5 flex flex-col",
                  a.isDefault && "ring-2 ring-gold/40",
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="size-12 rounded-xl bg-soft border border-border grid place-items-center">
                    <MapPin className="size-6 text-gold" />
                  </div>
                  {a.isDefault && (
                    <Badge className="bg-gold/15 text-gold border-0 text-[10px]">Default</Badge>
                  )}
                </div>
                <h3 className="font-medium mt-3">{a.label}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.address}</p>
                {a.area && <p className="text-xs text-muted-foreground mt-1">{a.area}</p>}

                <div className="mt-auto pt-4 flex flex-wrap items-center gap-1.5">
                  {!a.isDefault && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDefault(a)}
                      disabled={isBusy}
                      aria-label={`Set ${a.label} as default address`}
                      className="rounded-full border-midnight hover:bg-midnight hover:text-white gap-1.5"
                    >
                      {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Star className="size-3.5" />} Set default
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(a)}
                    aria-label={`Edit ${a.label} address`}
                    className="rounded-full hover:bg-secondary gap-1.5"
                  >
                    <Pencil className="size-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteTarget(a)}
                    aria-label={`Delete ${a.label} address`}
                    className="rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive gap-1.5"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] rounded-2xl border-border p-0">
          <DialogHeader className="px-6 pt-6">
            <DialogTitle>{editing ? "Edit address" : "Add address"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="p-6 pt-3 space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="addr-label">Label</Label>
              <Input
                id="addr-label"
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Home, Office…"
                className="bg-soft border-border h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-address">Address</Label>
              <Input
                id="addr-address"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, building, flat…"
                className="bg-soft border-border h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="addr-area">Area</Label>
              <Input
                id="addr-area"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="Dubai Marina, JLT…"
                className="bg-soft border-border h-11"
              />
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
              <Checkbox
                checked={form.isDefault}
                onCheckedChange={(v) => setForm({ ...form, isDefault: !!v })}
              />
              <span className="text-sm">Set as default address</span>
            </label>
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeDialog}
                disabled={saving}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="rounded-full bg-midnight text-white gap-1.5"
              >
                {saving && <Loader2 className="size-4 animate-spin" />}
                {saving ? "Saving…" : editing ? "Save changes" : "Add address"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && !deleting && setDeleteTarget(null)}
      >
        <AlertDialogContent className="rounded-2xl border-border">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this address?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">{deleteTarget?.label}</span>
              {" — "}
              {deleteTarget?.address}. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full" disabled={deleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="rounded-full bg-destructive text-white hover:bg-destructive gap-1.5"
            >
              {deleting ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
