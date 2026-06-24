"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Clock,
  DollarSign,
  Star,
  Layers,
  CheckCircle2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Kpi } from "../_components/kpi";

interface Service {
  id: string;
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  durationMin: number;
  category: string; // WASH | DETAIL | COATING | ADDON
  icon: string | null;
  popular: boolean;
  createdAt: string;
}

interface ServicesResponse {
  services: Service[];
}

const CATEGORIES = ["WASH", "DETAIL", "COATING", "ADDON"] as const;
type Category = (typeof CATEGORIES)[number];
type FilterKey = "ALL" | Category;

const CATEGORY_STYLES: Record<string, string> = {
  WASH: "border-gold/40 text-gold",
  DETAIL: "border-success/40 text-success",
  COATING: "border-primary/40 text-primary",
  ADDON: "border-muted-foreground/40 text-muted-foreground",
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "WASH", label: "Wash" },
  { key: "DETAIL", label: "Detail" },
  { key: "COATING", label: "Coating" },
  { key: "ADDON", label: "Add-ons" },
];

interface ServiceForm {
  slug: string;
  name: string;
  description: string;
  basePrice: string;
  durationMin: string;
  category: Category;
  popular: boolean;
}

function emptyForm(): ServiceForm {
  return {
    slug: "",
    name: "",
    description: "",
    basePrice: "",
    durationMin: "",
    category: "WASH",
    popular: false,
  };
}

function formFromService(s: Service): ServiceForm {
  return {
    slug: s.slug,
    name: s.name,
    description: s.description,
    basePrice: String(s.basePrice),
    durationMin: String(s.durationMin),
    category: (s.category as Category) ?? "WASH",
    popular: s.popular,
  };
}

export default function ServicesPage() {
  const { data, loading, error, refetch } = useFetch<ServicesResponse>(
    "/api/admin/services?XTransformPort=3000",
  );

  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Service | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const services = data?.services ?? [];

  const filtered = useMemo(
    () =>
      filter === "ALL"
        ? services
        : services.filter((s) => s.category === filter),
    [services, filter],
  );

  const popularCount = services.filter((s) => s.popular).length;
  const avgPrice = services.length
    ? services.reduce((sum, s) => sum + s.basePrice, 0) / services.length
    : 0;
  const categoryCount = new Set(services.map((s) => s.category)).size;

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm());
    setDialogOpen(true);
  };

  const openEdit = (s: Service) => {
    setEditing(s);
    setForm(formFromService(s));
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
  };

  const update = <K extends keyof ServiceForm>(key: K, value: ServiceForm[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    if (!form.name.trim() || !form.slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    const basePrice = Number(form.basePrice);
    const durationMin = Number(form.durationMin);
    if (Number.isNaN(basePrice) || basePrice < 0) {
      toast.error("Enter a valid base price");
      return;
    }
    if (Number.isNaN(durationMin) || durationMin <= 0) {
      toast.error("Enter a valid duration in minutes");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim(),
        name: form.name.trim(),
        description: form.description.trim(),
        basePrice,
        durationMin,
        category: form.category,
        popular: form.popular,
      };
      const url = editing
        ? `/api/admin/services/${editing.id}?XTransformPort=3000`
        : "/api/admin/services?XTransformPort=3000";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to save service");
      toast.success(editing ? "Service updated" : "Service added to catalog");
      closeDialog();
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save service");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (s: Service) => {
    setPendingDelete(s);
    setConfirmOpen(true);
  };

  const doDelete = async () => {
    if (!pendingDelete) return;
    const s = pendingDelete;
    setBusyId(s.id);
    setConfirmOpen(false);
    try {
      const res = await fetch(
        `/api/admin/services/${s.id}?XTransformPort=3000`,
        { method: "DELETE" },
      );
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to delete service");
      toast.success("Service removed from catalog");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete service");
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
      {/* KPI row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          icon={Sparkles}
          label="Total services"
          value={String(services.length)}
          delta={services.length ? "live" : "—"}
        />
        <Kpi
          icon={Star}
          label="Popular services"
          value={String(popularCount)}
          delta={
            services.length
              ? `${Math.round((popularCount / services.length) * 100)}%`
              : "—"
          }
        />
        <Kpi
          icon={DollarSign}
          label="Avg base price"
          value={
            services.length ? `AED ${avgPrice.toFixed(0)}` : "—"
          }
          delta={services.length ? "catalog" : "—"}
        />
        <Kpi
          icon={Layers}
          label="Categories in use"
          value={String(categoryCount)}
          delta={`${CATEGORIES.length} max`}
        />
      </div>

      {/* Toolbar: filter pills + add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter services by category"
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "h-11 min-w-11 px-4 rounded-full text-sm font-medium border transition-colors touch-target",
                  active
                    ? "bg-midnight text-white border-midnight"
                    : "bg-soft text-foreground border-border hover:border-midnight/40",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <Button
          onClick={openAdd}
          className="h-11 rounded-full bg-midnight text-white px-5 gap-2 shrink-0"
        >
          <Plus className="size-4" /> Add Service
        </Button>
      </div>

      {/* Body */}
      {loading ? (
        <Loading label="Loading service catalog…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          desc="Add your first service to start building the booking catalog."
          action={
            <Button
              onClick={openAdd}
              className="h-11 rounded-full bg-midnight text-white px-5 gap-2"
            >
              <Plus className="size-4" /> Add Service
            </Button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No services in this category"
          desc={`There are no services tagged "${filter}". Switch filters or add one.`}
          action={
            <Button
              onClick={() => setFilter("ALL")}
              variant="outline"
              className="h-11 rounded-full px-5"
            >
              Show all services
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => {
            const isBusy = busyId === s.id;
            return (
              <Card
                key={s.id}
                className="rounded-2xl border-border p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-midnight grid place-items-center shrink-0">
                      <Sparkles className="size-5 text-gold" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-sm truncate">{s.name}</h3>
                      <p className="text-xs text-muted-foreground truncate font-mono">
                        /{s.slug}
                      </p>
                    </div>
                  </div>
                  {s.popular && (
                    <Badge
                      variant="outline"
                      className="border-gold/40 text-gold text-[10px] shrink-0 gap-1"
                    >
                      <Star className="size-3" fill="currentColor" /> Popular
                    </Badge>
                  )}
                </div>

                {s.description ? (
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {s.description}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    No description
                  </p>
                )}

                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px]",
                      CATEGORY_STYLES[s.category] ??
                        "border-muted-foreground/40 text-muted-foreground",
                    )}
                  >
                    {s.category}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-xl bg-soft border border-border p-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <DollarSign className="size-3.5" />
                      <span className="text-[10px] uppercase tracking-wide">
                        Base price
                      </span>
                    </div>
                    <p className="font-display text-lg font-medium mt-0.5">
                      AED {s.basePrice.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl bg-soft border border-border p-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="size-3.5" />
                      <span className="text-[10px] uppercase tracking-wide">
                        Duration
                      </span>
                    </div>
                    <p className="font-display text-lg font-medium mt-0.5">
                      {s.durationMin}
                      <span className="text-sm text-muted-foreground ml-1">
                        min
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 mt-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(s)}
                    disabled={isBusy}
                    className="h-11 flex-1 rounded-full gap-1.5"
                    aria-label={`Edit ${s.name}`}
                  >
                    <Pencil className="size-4" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => confirmDelete(s)}
                    disabled={isBusy}
                    className="h-11 w-11 p-0 rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label={`Delete ${s.name}`}
                  >
                    {isBusy ? (
                      <Spinner className="size-4" />
                    ) : (
                      <Trash2 className="size-4" />
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !o && closeDialog()}>
        <DialogContent
          aria-describedby={undefined}
          className="max-w-lg w-[calc(100%-2rem)] max-h-[92vh] overflow-y-auto nice-scroll"
        >
          <VisuallyHidden>
            <DialogTitle>
              {editing ? "Edit service" : "Add a new service"}
            </DialogTitle>
          </VisuallyHidden>

          <div className="flex items-center gap-3 pr-8">
            <div className="size-10 rounded-xl bg-midnight grid place-items-center shrink-0">
              <Sparkles className="size-5 text-gold" />
            </div>
            <div>
              <h2 className="font-display text-lg font-medium leading-tight">
                {editing ? "Edit service" : "Add a new service"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {editing
                  ? "Update catalog entry — changes apply to new bookings."
                  : "Create a catalog entry customers can book."}
              </p>
            </div>
          </div>

          <FieldGroup>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="svc-slug">Slug</FieldLabel>
                <Input
                  id="svc-slug"
                  value={form.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  placeholder="express-wash"
                  className="h-11"
                  autoCapitalize="none"
                  autoCorrect="off"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="svc-name">Name</FieldLabel>
                <Input
                  id="svc-name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Express Wash"
                  className="h-11"
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="svc-desc">Description</FieldLabel>
              <Textarea
                id="svc-desc"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Quick exterior wash & dry, ideal for weekly upkeep."
                className="min-h-20"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="svc-price">Base price (AED)</FieldLabel>
                <Input
                  id="svc-price"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  value={form.basePrice}
                  onChange={(e) => update("basePrice", e.target.value)}
                  placeholder="89"
                  className="h-11"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="svc-duration">Duration (min)</FieldLabel>
                <Input
                  id="svc-duration"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={form.durationMin}
                  onChange={(e) => update("durationMin", e.target.value)}
                  placeholder="45"
                  className="h-11"
                />
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Category</FieldLabel>
                <Select
                  value={form.category}
                  onValueChange={(v) => update("category", v as Category)}
                >
                  <SelectTrigger className="h-11 w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c.charAt(0) + c.slice(1).toLowerCase()}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Visibility</FieldLabel>
                <label
                  htmlFor="svc-popular"
                  className="flex items-center gap-3 h-11 px-3 rounded-md border border-border bg-soft cursor-pointer"
                >
                  <Checkbox
                    id="svc-popular"
                    checked={form.popular}
                    onCheckedChange={(v) => update("popular", v === true)}
                  />
                  <span className="text-sm">Mark as popular</span>
                </label>
              </Field>
            </div>
          </FieldGroup>

          <div className="flex gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={closeDialog}
              disabled={saving}
              className="h-11 rounded-full"
            >
              Cancel
            </Button>
            <Button
              onClick={save}
              disabled={saving}
              className="ml-auto h-11 rounded-full bg-midnight text-white px-6 gap-2"
            >
              {saving ? (
                <>
                  <Spinner className="size-4" /> Saving…
                </>
              ) : (
                <>
                  {editing ? "Save changes" : "Add service"}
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
            <AlertDialogTitle>Delete this service?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes &ldquo;
              {pendingDelete?.name ?? "this service"}&rdquo; from the catalog.
              Existing bookings keep their data, but new bookings can no longer
              select it. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setPendingDelete(null)}
              className="h-11 rounded-full"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={doDelete}
              className="h-11 rounded-full bg-destructive text-white hover:bg-destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
