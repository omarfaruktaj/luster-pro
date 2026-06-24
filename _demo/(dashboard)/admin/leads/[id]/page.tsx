"use client";

import { useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft, Phone, Mail, MessageSquare, Calendar, Clock, User, Activity,
  Plus, Trash2, Bell, Star,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFetch, useInvalidate } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface LeadDetail {
  id: string; name: string; email: string | null; phone: string;
  source: string; type: string; interest: string | null; message: string | null;
  notes: string; score: number; status: string; followUpAt: string | null;
  createdAt: string; customerId: string | null;
  customer: { id: string; name: string | null; email: string; phone: string | null } | null;
}

interface LeadNote { text: string; authorId: string; createdAt: string; }

const statusColor: Record<string, string> = {
  WON: "border-success/40 text-success",
  QUALIFIED: "border-gold/40 text-gold",
  CONTACTED: "border-info/40 text-info",
  NEW: "border-muted-foreground/40 text-muted-foreground",
  NEGOTIATING: "border-primary/40 text-primary",
  LOST: "border-destructive/40 text-destructive",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, refetch } = useFetch<{ lead: LeadDetail }>(`/api/admin/leads/${id}?XTransformPort=3000`);
  const invalidate = useInvalidate();
  const [noteText, setNoteText] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const lead = data?.lead;
  const notes: LeadNote[] = lead?.notes ? JSON.parse(lead.notes) : [];

  // Mutation: add note
  const addNoteMutation = useMutation({
    mutationFn: async (note: string) => {
      const res = await fetch(`/api/admin/leads/${id}?XTransformPort=3000`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }), credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      return note;
    },
    onSuccess: () => { toast.success("Note added"); setNoteText(""); invalidate("/api/admin/leads"); },
    onError: () => toast.error("Failed to add note"),
  });

  // Mutation: update status
  const statusMutation = useMutation({
    mutationFn: async (newStatus: string) => {
      const res = await fetch(`/api/admin/leads/${id}?XTransformPort=3000`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }), credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      return newStatus;
    },
    onSuccess: (s) => { toast.success(`Lead moved to ${s}`); invalidate("/api/admin/leads"); },
    onError: () => toast.error("Failed to update status"),
  });

  // Mutation: schedule follow-up
  const followUpMutation = useMutation({
    mutationFn: async (date: string | null) => {
      const res = await fetch(`/api/admin/leads/${id}?XTransformPort=3000`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followUpAt: date }), credentials: "include",
      });
      if (!res.ok) throw new Error("Failed");
      return date;
    },
    onSuccess: () => { toast.success("Follow-up scheduled"); invalidate("/api/admin/leads"); },
    onError: () => toast.error("Failed to schedule follow-up"),
  });

  // Mutation: delete lead
  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/leads/${id}?XTransformPort=3000`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed");
    },
    onSuccess: () => { toast.success("Lead deleted"); window.location.href = "/admin/leads"; },
    onError: () => toast.error("Failed to delete lead"),
  });

  if (loading) return <Loading label="Loading lead…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!lead) return <EmptyState title="Lead not found" desc="This lead may have been deleted." />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      <Link href="/admin/leads">
        <Button variant="ghost" size="sm" className="gap-1.5 rounded-full">
          <ArrowLeft className="size-4" /> Back to leads
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="size-14 rounded-2xl bg-midnight text-gold grid place-items-center font-medium text-lg shrink-0">
            {lead.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-medium">{lead.name}</h1>
              <Badge variant="outline" className={cn("text-xs", statusColor[lead.status])}>{lead.status}</Badge>
              <Badge variant="outline" className="text-xs">{lead.source}</Badge>
              <Badge variant="outline" className="text-xs">{lead.type}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Created {fmtDate(lead.createdAt)} · Score: {lead.score}/100
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={lead.status} onValueChange={(v) => statusMutation.mutate(v)}>
            <SelectTrigger className="w-[150px] h-10 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="NEW">New</SelectItem>
              <SelectItem value="CONTACTED">Contacted</SelectItem>
              <SelectItem value="QUALIFIED">Qualified</SelectItem>
              <SelectItem value="NEGOTIATING">Negotiating</SelectItem>
              <SelectItem value="WON">Won</SelectItem>
              <SelectItem value="LOST">Lost</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="gap-1.5 rounded-full text-destructive hover:bg-destructive/10" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="size-3.5" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Contact + message */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Contact info</h3>
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-2.5"><Phone className="size-4 text-muted-foreground" /><span>{lead.phone}</span></div>
              {lead.email && <div className="flex items-center gap-2.5"><Mail className="size-4 text-muted-foreground" /><span className="break-all">{lead.email}</span></div>}
              {lead.interest && <div className="flex items-center gap-2.5"><Star className="size-4 text-muted-foreground" /><span>{lead.interest}</span></div>}
            </div>
            {lead.customer && (
              <Link href={`/admin/customers/${lead.customer.id}`}>
                <Button variant="outline" size="sm" className="w-full mt-4 rounded-full gap-1.5">
                  <User className="size-3.5" /> View customer profile
                </Button>
              </Link>
            )}
          </Card>

          {/* Follow-up scheduling */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4 flex items-center gap-2"><Bell className="size-4 text-gold" /> Follow-up</h3>
            {lead.followUpAt && (
              <div className="mb-3 p-3 rounded-xl bg-gold/5 border border-gold/20">
                <p className="text-xs text-muted-foreground">Scheduled for</p>
                <p className="font-medium text-sm">{fmtDate(lead.followUpAt)}</p>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Input type="datetime-local" value={followUpAt} onChange={(e) => setFollowUpAt(e.target.value)} className="h-10" />
              <div className="flex gap-2">
                <Button size="sm" className="rounded-full gap-1.5 flex-1" disabled={!followUpAt || followUpMutation.isPending}
                  onClick={() => followUpMutation.mutate(followUpAt)}>
                  <Calendar className="size-3.5" /> Schedule
                </Button>
                {lead.followUpAt && (
                  <Button size="sm" variant="outline" className="rounded-full" disabled={followUpMutation.isPending}
                    onClick={() => { setFollowUpAt(""); followUpMutation.mutate(null); }}>
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Original message */}
          {lead.message && (
            <Card className="rounded-2xl border-border p-6">
              <h3 className="font-medium mb-3 flex items-center gap-2"><MessageSquare className="size-4 text-gold" /> Original message</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{lead.message}</p>
            </Card>
          )}
        </div>

        {/* Right: Notes timeline */}
        <div className="lg:col-span-2">
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4 flex items-center gap-2"><Activity className="size-4 text-gold" /> Notes & Activity ({notes.length})</h3>

            {/* Add note */}
            <div className="flex flex-col gap-2 mb-6">
              <Textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note about this lead…"
                className="bg-soft border-border min-h-[60px] resize-none"
                maxLength={2000}
              />
              <Button
                size="sm"
                className="rounded-full gap-1.5 self-end"
                disabled={!noteText.trim() || addNoteMutation.isPending}
                onClick={() => addNoteMutation.mutate(noteText.trim())}
              >
                <Plus className="size-3.5" /> {addNoteMutation.isPending ? "Adding…" : "Add note"}
              </Button>
            </div>

            {/* Timeline */}
            {notes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No notes yet. Add the first one above.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {notes.slice().reverse().map((note, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="size-8 rounded-lg bg-soft border border-border grid place-items-center shrink-0 mt-0.5">
                      <MessageSquare className="size-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{note.text}</p>
                      <p className="text-xs text-muted-foreground mt-1">{fmtDate(note.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Delete confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={(o) => !deleting && setDeleteOpen(o)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete the lead and all associated notes. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); setDeleting(true); deleteMutation.mutate(undefined, { onSettled: () => setDeleting(false) }); }}
              disabled={deleting} className="bg-destructive text-white hover:bg-destructive">
              {deleting ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
