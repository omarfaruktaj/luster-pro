"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Terminal, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Loading, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AddScriptDialog } from "../_components/add-script-dialog";

export default function ScriptsPage() {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {/* Injected Scripts Manager */}
      <InjectedScriptsSection />

      {/* Operational Scripts */}
      <OperationalScriptsSection />
    </motion.div>
  );
}

/* ----- Section 1: Injected Scripts (add/manage) ----- */
function InjectedScriptsSection() {
  const { data, loading, error, refetch } = useFetch<{ scripts: any[] }>("/api/admin/custom-scripts?XTransformPort=3000");
  const [addOpen, setAddOpen] = useState(false);
  const [editScript, setEditScript] = useState<any | null>(null);
  const [deleteScript, setDeleteScript] = useState<any | null>(null);
  const [deleting, setDeleting] = useState(false);
  const scripts = data?.scripts ?? [];

  const toggle = async (s: any) => {
    try {
      const res = await fetch(`/api/admin/custom-scripts/${s.id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !s.enabled }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.error || "Failed");
      }
      toast.success(`${s.name} ${s.enabled ? "disabled" : "enabled"}`);
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to toggle");
    }
  };

  const confirmDelete = async () => {
    const s = deleteScript;
    if (!s) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/custom-scripts/${s.id}?XTransformPort=3000`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => null);
        throw new Error(d?.error || "Failed");
      }
      toast.success("Script deleted");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setDeleting(false);
      setDeleteScript(null);
    }
  };

  const TYPE_ICON: Record<string, string> = {
    gtm: "🏷️",
    ga4: "📊",
    "meta-pixel": "📘",
    "tiktok-pixel": "🎵",
    linkedin: "💼",
    clarity: "🔍",
    hotjar: "🔥",
    custom: "⚙️",
  };

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-border p-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Terminal className="size-5 text-gold" />
            <div>
              <h3 className="font-medium">Injected scripts</h3>
              <p className="text-sm text-muted-foreground">Add Tag Manager, analytics pixels, chat widgets &amp; custom scripts. Injected site-wide.</p>
            </div>
          </div>
          <Button onClick={() => setAddOpen(true)} className="rounded-full bg-midnight text-white h-10 gap-2">
            <Plus className="size-4" /> Add Script
          </Button>
        </div>
      </Card>

      {loading ? (
        <Loading label="Loading scripts…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : scripts.length === 0 ? (
        <Card className="rounded-2xl border-border p-10 text-center">
          <div className="size-14 rounded-2xl bg-soft border border-border grid place-items-center mx-auto mb-4">
            <Terminal className="size-7 text-muted-foreground" />
          </div>
          <h4 className="font-medium">No injected scripts yet</h4>
          <p className="text-sm text-muted-foreground mt-1">Add Google Tag Manager, Meta Pixel, or any custom script.</p>
          <Button onClick={() => setAddOpen(true)} className="mt-4 rounded-full bg-midnight text-white h-10 gap-2">
            <Plus className="size-4" /> Add your first script
          </Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {scripts.map((s) => (
            <Card key={s.id} className="rounded-2xl border-border p-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center text-lg shrink-0">{TYPE_ICON[s.type] || "⚙️"}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{s.name}</p>
                    <Badge variant="outline" className="text-[10px] capitalize">{s.type.replace("-", " ")}</Badge>
                    <Badge variant="outline" className="text-[10px]">{s.position}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">{s.notes || s.code.slice(0, 80) + "…"}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggle(s)}
                    className={cn("relative w-11 h-6 rounded-full transition-colors", s.enabled ? "bg-success" : "bg-secondary")}
                    aria-label="Toggle"
                  >
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", s.enabled ? "translate-x-5 left-0.5" : "left-0.5")} />
                  </button>
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={() => setEditScript(s)}>Edit</Button>
                  <button onClick={() => setDeleteScript(s)} aria-label={`Delete ${s.name}`} className="size-8 rounded-lg hover:bg-destructive/10 grid place-items-center text-muted-foreground hover:text-destructive">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {(addOpen || editScript) && (
        <AddScriptDialog
          open={addOpen || !!editScript}
          editScript={editScript}
          onClose={() => { setAddOpen(false); setEditScript(null); }}
          onSaved={() => { setAddOpen(false); setEditScript(null); refetch(); }}
        />
      )}

      <AlertDialog
        open={!!deleteScript}
        onOpenChange={(o) => !o && !deleting && setDeleteScript(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{deleteScript?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This script will be permanently removed from the site. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive"
            >
              {deleting ? "Deleting…" : "Delete script"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ----- Section 2: Operational Scripts (existing, run-once) ----- */
function OperationalScriptsSection() {
  const { data, loading, error, refetch } = useFetch<{ scripts: any[] }>("/api/admin/scripts?XTransformPort=3000");
  const [running, setRunning] = useState<string | null>(null);
  const [result, setResult] = useState<{ scriptId: string; message: string } | null>(null);
  const scripts = data?.scripts ?? [];

  const SCRIPT_META: Record<string, { desc: string; danger: "low" | "medium" | "high" }> = {
    award_loyalty: { desc: "Award loyalty points to all customers", danger: "low" },
    complete_stale_bookings: { desc: "Mark confirmed bookings older than 30 days as completed", danger: "medium" },
    cancel_stale_pending: { desc: "Cancel pending bookings older than 7 days", danger: "medium" },
    gdpr_cleanup: { desc: "Anonymise guest accounts older than 90 days (GDPR compliance)", danger: "high" },
  };

  const run = async (scriptId: string) => {
    const meta = SCRIPT_META[scriptId];
    if (meta?.danger === "high" && !confirm(`This is a high-impact operation. Run "${scriptId}"?`)) return;

    // Prompt for args if the script needs them
    let args: Record<string, unknown> = {};
    if (scriptId === "award_loyalty") {
      const input = prompt("How many loyalty points to award each customer?", "50");
      if (!input) return;
      const points = Number(input);
      if (!Number.isInteger(points) || points < 1 || points > 1000) {
        toast.error("Points must be a whole number between 1 and 1000");
        return;
      }
      args = { points };
    }

    setRunning(scriptId);
    setResult(null);
    try {
      const res = await fetch("/api/admin/scripts?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scriptId, args }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setResult({ scriptId, message: d.message });
      toast.success(d.message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Script failed");
    } finally {
      setRunning(null);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border-border p-5">
        <div className="flex items-center gap-2 mb-1">
          <Terminal className="size-5 text-gold" />
          <h3 className="font-medium">Operational scripts</h3>
        </div>
        <p className="text-sm text-muted-foreground">Predefined, whitelisted bulk operations. All runs are audit-logged.</p>
      </Card>

      {loading ? (
        <Loading label="Loading scripts…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {scripts.map((s) => {
            const meta = SCRIPT_META[s.id] || { desc: s.name, danger: "low" as const };
            return (
              <Card key={s.id} className="rounded-2xl border-border p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center"><Terminal className="size-5 text-gold" /></div>
                  <Badge variant="outline" className={cn("text-[10px] capitalize", meta.danger === "high" ? "border-destructive/40 text-destructive" : meta.danger === "medium" ? "border-gold/40 text-gold" : "border-success/40 text-success")}>{meta.danger}</Badge>
                </div>
                <h4 className="font-medium capitalize">{s.name}</h4>
                <p className="text-sm text-muted-foreground mt-1">{meta.desc}</p>
                <Button onClick={() => run(s.id)} disabled={running === s.id} className="w-full mt-4 rounded-full bg-midnight text-white h-10 hover:bg-midnight-2 gap-2">
                  {running === s.id ? "Running…" : <>Run script</>}
                </Button>
                {result?.scriptId === s.id && (
                  <div className="mt-3 p-3 rounded-xl bg-success/10 border border-success/20 text-sm text-success flex items-start gap-2">
                    <CheckCircle2 className="size-4 mt-0.5 shrink-0" /> {result?.message}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
