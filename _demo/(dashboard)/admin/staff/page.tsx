"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  HardHat, Plus, Pencil, Trash2, Phone, Mail, MapPin, Star,
  CheckCircle2, Clock, DollarSign, CalendarClock,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectTrigger, SelectContent, SelectItem, SelectGroup, SelectValue,
} from "@/components/ui/select";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Kpi } from "../_components/kpi";
import { AREAS } from "@/lib/data";

interface StaffMember {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  role: string;
  areas: string[];
  status: string;
  hireDate: string;
  rating: number;
  todayCount: number;
  todayCompleted: number;
  todayRevenue: number;
}

export default function StaffPage() {
  const { data, loading, error, refetch } = useFetch<{ staff: StaffMember[] }>(
    "/api/admin/staff?XTransformPort=3000"
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StaffMember | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Form state
  const [form, setForm] = useState({
    name: "", phone: "", email: "", role: "CREW", status: "ACTIVE",
  });
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);

  const staff = data?.staff ?? [];
  const activeStaff = staff.filter((s) => s.status === "ACTIVE");
  const todayAssignments = staff.reduce((sum, s) => sum + s.todayCount, 0);
  const todayCompleted = staff.reduce((sum, s) => sum + s.todayCompleted, 0);
  const todayRevenue = staff.reduce((sum, s) => sum + s.todayRevenue, 0);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", phone: "", email: "", role: "CREW", status: "ACTIVE" });
    setSelectedAreas([]);
    setDialogOpen(true);
  };

  const openEdit = (s: StaffMember) => {
    setEditing(s);
    setForm({
      name: s.name,
      phone: s.phone || "",
      email: s.email || "",
      role: s.role,
      status: s.status,
    });
    setSelectedAreas(s.areas);
    setDialogOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, areas: selectedAreas };
      const url = editing
        ? `/api/admin/staff/${editing.id}?XTransformPort=3000`
        : "/api/admin/staff?XTransformPort=3000";
      const res = await fetch(url, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success(editing ? "Staff member updated" : "Staff member added");
      setDialogOpen(false);
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/staff/${deleteTarget.id}?XTransformPort=3000`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Staff member removed");
      setDeleteTarget(null);
      refetch();
    } catch {
      toast.error("Failed to delete staff member");
    } finally {
      setDeleting(false);
    }
  };

  const toggleArea = (slug: string) => {
    setSelectedAreas((a) => (a.includes(slug) ? a.filter((x) => x !== slug) : [...a, slug]));
  };

  if (loading) return <Loading label="Loading staff…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;

  const statusColor = (status: string) =>
    status === "ACTIVE" ? "text-success" : status === "OFF_DUTY" ? "text-warning" : "text-muted-foreground";
  const roleBadge = (role: string) =>
    role === "MANAGER" ? "bg-gold/15 text-gold" : role === "LEAD" ? "bg-info/15 text-info" : "bg-secondary text-muted-foreground";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      {/* KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi icon={HardHat} label="Total staff" value={String(staff.length)} />
        <Kpi icon={CheckCircle2} label="Active" value={String(activeStaff.length)} />
        <Kpi icon={CalendarClock} label="Today's jobs" value={String(todayAssignments)} />
        <Kpi icon={DollarSign} label="Revenue today" value={`AED ${todayRevenue.toLocaleString()}`} />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {staff.length} staff member{staff.length !== 1 ? "s" : ""}
        </p>
        <Button onClick={openCreate} className="gap-2 rounded-full bg-midnight text-white hover:bg-midnight-2">
          <Plus className="size-4" /> Add Staff
        </Button>
      </div>

      {/* Staff grid */}
      {staff.length === 0 ? (
        <EmptyState title="No staff yet" desc="Add crew members to manage assignments and track performance." action={
          <Button onClick={openCreate} className="gap-2 rounded-full bg-midnight text-white hover:bg-midnight-2">
            <Plus className="size-4" /> Add your first staff member
          </Button>
        } />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((s) => (
            <Card key={s.id} className="rounded-2xl border-border p-5 flex flex-col gap-3 bg-card">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-11 rounded-xl bg-midnight grid place-items-center text-gold font-medium shrink-0">
                    {s.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{s.name}</p>
                    <span className={cn("inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase", roleBadge(s.role))}>
                      {s.role}
                    </span>
                  </div>
                </div>
                <span className={cn("text-xs font-medium shrink-0", statusColor(s.status))}>{s.status}</span>
              </div>

              {/* Contact */}
              <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                {s.phone && <span className="flex items-center gap-1.5"><Phone className="size-3" /> {s.phone}</span>}
                {s.email && <span className="flex items-center gap-1.5 truncate"><Mail className="size-3 shrink-0" /> {s.email}</span>}
              </div>

              {/* Areas */}
              {s.areas.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {s.areas.slice(0, 4).map((a) => {
                    const area = AREAS.find((x) => x.slug === a);
                    return (
                      <span key={a} className="px-2 py-0.5 rounded-full bg-soft text-[10px] text-muted-foreground">
                        {area?.name ?? a}
                      </span>
                    );
                  })}
                  {s.areas.length > 4 && (
                    <span className="px-2 py-0.5 rounded-full bg-soft text-[10px] text-muted-foreground">
                      +{s.areas.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border text-center">
                <div>
                  <p className="text-lg font-display font-medium">{s.todayCount}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Today</p>
                </div>
                <div>
                  <p className="text-lg font-display font-medium text-success">{s.todayCompleted}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Done</p>
                </div>
                <div>
                  <p className="text-lg font-display font-medium text-gold flex items-center justify-center gap-0.5">
                    <Star className="size-3 fill-gold" />{s.rating.toFixed(1)}
                  </p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Rating</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1.5 rounded-full" onClick={() => openEdit(s)}>
                  <Pencil className="size-3.5" /> Edit
                </Button>
                <Button variant="outline" size="sm" className="rounded-full text-destructive hover:bg-destructive/10" onClick={() => setDeleteTarget(s)}>
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(o) => !saving && setDialogOpen(o)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] p-0 border-border rounded-[2rem]">
          <DialogTitle className="sr-only">{editing ? "Edit staff member" : "Add staff member"}</DialogTitle>
          <div className="p-6">
            <h2 className="font-display text-xl font-medium mb-5">{editing ? "Edit staff member" : "Add staff member"}</h2>
            <form onSubmit={save} className="flex flex-col gap-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ahmed Hassan" className="h-11" required />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <FieldLabel htmlFor="phone">Phone</FieldLabel>
                    <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+971 50 123 4567" className="h-11" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="ahmed@lustre.ae" className="h-11" />
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field>
                    <FieldLabel>Role</FieldLabel>
                    <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="CREW">Crew</SelectItem>
                          <SelectItem value="LEAD">Lead</SelectItem>
                          <SelectItem value="MANAGER">Manager</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel>Status</FieldLabel>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="OFF_DUTY">Off duty</SelectItem>
                          <SelectItem value="TERMINATED">Terminated</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Assigned areas</FieldLabel>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto nice-scroll p-1">
                    {AREAS.map((a) => (
                      <button
                        key={a.slug}
                        type="button"
                        onClick={() => toggleArea(a.slug)}
                        aria-pressed={selectedAreas.includes(a.slug)}
                        className={cn(
                          "rounded-lg p-2 text-left border text-xs transition-all min-h-[36px]",
                          selectedAreas.includes(a.slug) ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                        )}
                      >
                        <span className="mr-1">{a.emoji}</span>{a.name}
                      </button>
                    ))}
                  </div>
                </Field>
              </FieldGroup>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1 rounded-full" onClick={() => setDialogOpen(false)} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className="flex-1 rounded-full bg-midnight text-white hover:bg-midnight-2 gap-2">
                  {saving ? <><Spinner className="size-4" /> Saving…</> : editing ? "Save changes" : "Add staff"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !deleting && !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove staff member?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove {deleteTarget?.name} from the staff roster. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? <Spinner className="size-4" /> : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
