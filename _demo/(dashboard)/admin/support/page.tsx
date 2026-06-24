"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  LifeBuoy,
  MessageCircle,
  Send,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Kpi } from "../_components/kpi";

interface SupportTicket {
  id: string;
  subject: string;
  message: string;
  status: string; // OPEN | IN_PROGRESS | RESOLVED
  priority: string; // NORMAL | HIGH | URGENT
  createdAt: string;
  customer?: { name: string | null; email: string; phone: string | null } | null;
}

interface SupportMessage {
  id: string;
  author: string; // customer | staff
  message: string;
  createdAt: string;
}

type StatusFilter = "ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
];

const STATUS_LABEL: Record<string, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
};

const STATUS_BADGE: Record<string, string> = {
  OPEN: "border-gold/40 text-gold",
  IN_PROGRESS: "border-info/40 text-info",
  RESOLVED: "border-success/40 text-success",
};

const PRIORITY_BADGE: Record<string, string> = {
  NORMAL: "border-muted-foreground/40 text-muted-foreground",
  HIGH: "border-gold/40 text-gold",
  URGENT: "border-destructive/40 text-destructive",
};

function fmtDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function relTime(iso: string) {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    return new Date(iso).toLocaleDateString("en", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return iso;
  }
}

export default function SupportPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const { data, loading, error, refetch } = useFetch<{ tickets: SupportTicket[] }>(
    "/api/admin/support?XTransformPort=3000",
  );

  const [selected, setSelected] = useState<SupportTicket | null>(null);
  const [thread, setThread] = useState<SupportMessage[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const tickets = data?.tickets ?? [];
  const filtered =
    statusFilter === "ALL"
      ? tickets
      : tickets.filter((t) => t.status === statusFilter);

  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "OPEN").length,
    inProgress: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    resolved: tickets.filter((t) => t.status === "RESOLVED").length,
  };
  const resolvedPct =
    counts.total > 0
      ? Math.round((counts.resolved / counts.total) * 100)
      : 0;

  const countFor = (f: StatusFilter): number => {
    if (f === "ALL") return counts.total;
    if (f === "OPEN") return counts.open;
    if (f === "IN_PROGRESS") return counts.inProgress;
    if (f === "RESOLVED") return counts.resolved;
    return 0;
  };

  // Fetch the full thread whenever a ticket is opened.
  useEffect(() => {
    if (!selected) {
      setThread([]);
      setReply("");
      return;
    }
    let cancelled = false;
    setThreadLoading(true);
    setThread([]);
    fetch(`/api/admin/support/${selected.id}?XTransformPort=3000`, {
      cache: "no-store",
    })
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (!r.ok) throw new Error(j?.error || "Failed to load thread");
        return j as { messages?: SupportMessage[] };
      })
      .then((j) => {
        if (cancelled) return;
        setThread(j.messages ?? []);
      })
      .catch((e) => {
        if (!cancelled)
          toast.error(
            e instanceof Error ? e.message : "Failed to load thread",
          );
      })
      .finally(() => {
        if (!cancelled) setThreadLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const sendReply = async () => {
    if (!selected) return;
    const message = reply.trim();
    if (!message) {
      toast.error("Reply cannot be empty");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/admin/support?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: selected.id,
          message,
          status: selected.status,
        }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to send reply");
      toast.success("Reply sent");
      const newMsg: SupportMessage = {
        id: d?.message?.id ?? `tmp-${Date.now()}`,
        author: "staff",
        message,
        createdAt: d?.message?.createdAt ?? new Date().toISOString(),
      };
      setThread((prev) => [...prev, newMsg]);
      setReply("");
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  const changeStatus = async (newStatus: string) => {
    if (!selected || newStatus === selected.status) return;
    const prevStatus = selected.status;
    setStatusUpdating(true);
    // Optimistic update.
    setSelected({ ...selected, status: newStatus });
    try {
      const res = await fetch(
        `/api/admin/support/${selected.id}?XTransformPort=3000`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        },
      );
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to update status");
      toast.success(`Ticket marked ${STATUS_LABEL[newStatus] ?? newStatus}`);
      refetch();
    } catch (e) {
      setSelected({ ...selected, status: prevStatus });
      toast.error(
        e instanceof Error ? e.message : "Failed to update status",
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Kpi
          icon={LifeBuoy}
          label="Total tickets"
          value={String(counts.total)}
          delta={counts.total ? `${resolvedPct}% resolved` : "—"}
          up
        />
        <Kpi
          icon={MessageCircle}
          label="Open"
          value={String(counts.open)}
          delta={counts.open ? "needs action" : "all clear"}
          up={counts.open === 0}
        />
        <Kpi
          icon={Clock}
          label="In progress"
          value={String(counts.inProgress)}
          delta={counts.inProgress ? "ongoing" : "idle"}
          up={counts.inProgress > 0}
        />
        <Kpi
          icon={CheckCircle2}
          label="Resolved"
          value={String(counts.resolved)}
          delta={`${resolvedPct}%`}
          up
        />
      </div>

      {/* Status filter pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter tickets by status">
        {STATUS_FILTERS.map((f) => {
          const active = statusFilter === f.value;
          const count = countFor(f.value);
          return (
            <button
              key={f.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(f.value)}
              className={cn(
                "h-11 px-4 rounded-full text-sm font-medium border transition-colors",
                "flex items-center gap-2 min-w-[44px]",
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-card-foreground border-border hover:bg-secondary",
              )}
            >
              {f.label}
              <span
                className={cn(
                  "text-[10px] px-1.5 py-0.5 rounded-full tabular-nums leading-none",
                  active
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ticket list */}
      {loading ? (
        <Loading label="Loading support tickets…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No support tickets"
          desc="Customer support requests will appear here for your team to triage and respond to."
        />
      ) : (
        <Card className="rounded-2xl border-border p-4 sm:p-5">
          <div className="space-y-2 max-h-[640px] overflow-y-auto nice-scroll pr-1">
            {filtered.map((t) => {
              const initials = (
                t.customer?.name ||
                t.customer?.email ||
                "?"
              )
                .charAt(0)
                .toUpperCase();
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelected(t)}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border border-border bg-card hover:bg-secondary transition-colors",
                    "flex flex-col sm:flex-row sm:items-center gap-3 min-h-[88px]",
                  )}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="size-10 rounded-full bg-midnight text-gold grid place-items-center font-medium text-sm shrink-0">
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium truncate">{t.subject}</p>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            STATUS_BADGE[t.status] ??
                              "border-muted-foreground/40 text-muted-foreground",
                          )}
                        >
                          {STATUS_LABEL[t.status] ?? t.status}
                        </Badge>
                        {t.priority && t.priority !== "NORMAL" && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-[10px]",
                              PRIORITY_BADGE[t.priority] ??
                                "border-muted-foreground/40 text-muted-foreground",
                            )}
                          >
                            {t.priority}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate mt-0.5">
                        {t.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {t.customer?.name || "Unknown"} · {t.customer?.email}
                        {t.customer?.phone ? ` · ${t.customer.phone}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 sm:pl-3 sm:border-l sm:border-border">
                    <Clock className="size-3.5" />
                    {relTime(t.createdAt)}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      )}

      {/* Thread dialog */}
      <Dialog
        open={!!selected}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col gap-0 p-0">
          <VisuallyHidden>
            <DialogTitle>Support ticket thread</DialogTitle>
          </VisuallyHidden>

          {/* Header — ticket details + status control */}
          <div className="p-5 border-b border-border shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium truncate">
                  {selected?.subject}
                </p>
                <p className="text-xs text-muted-foreground mt-1 truncate">
                  {selected?.customer?.name || "Unknown"} ·{" "}
                  {selected?.customer?.email}
                  {selected?.customer?.phone
                    ? ` · ${selected.customer.phone}`
                    : ""}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Select
                  value={selected?.status ?? "OPEN"}
                  onValueChange={changeStatus}
                  disabled={statusUpdating || !selected}
                >
                  <SelectTrigger
                    className="h-11 w-[160px] border-border"
                    aria-label="Ticket status"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Original ticket message as context */}
            {selected && (
              <div className="mt-3 rounded-xl bg-secondary/60 border border-border p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
                  Original request
                </p>
                <p className="text-sm text-card-foreground whitespace-pre-wrap break-words line-clamp-4">
                  {selected.message}
                </p>
              </div>
            )}
          </div>

          {/* Message thread */}
          <div className="flex-1 overflow-y-auto nice-scroll p-5 space-y-3 min-h-[200px] max-h-[44vh]">
            {threadLoading ? (
              <div className="flex items-center justify-center py-10 text-sm text-muted-foreground">
                <Spinner className="size-5 text-gold mr-2" />
                Loading thread…
              </div>
            ) : thread.length === 0 ? (
              <div className="text-center py-10 text-sm text-muted-foreground">
                <MessageCircle className="size-7 mx-auto mb-2 opacity-40" />
                No replies yet. Start the conversation below.
              </div>
            ) : (
              thread.map((m) => {
                const isStaff = m.author === "staff";
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex",
                      isStaff ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[82%] rounded-2xl px-4 py-2.5 text-sm",
                        isStaff
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-secondary text-card-foreground rounded-bl-md",
                      )}
                    >
                      <div
                        className={cn(
                          "flex items-center gap-1.5 mb-1 text-[10px] uppercase tracking-wide",
                          isStaff
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground",
                        )}
                      >
                        {isStaff ? "Staff" : "Customer"}
                      </div>
                      <p className="whitespace-pre-wrap break-words">
                        {m.message}
                      </p>
                      <p
                        className={cn(
                          "text-[10px] mt-1",
                          isStaff
                            ? "text-primary-foreground/60"
                            : "text-muted-foreground",
                        )}
                      >
                        {fmtDate(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Reply form */}
          <div className="p-5 border-t border-border shrink-0">
            <Field>
              <FieldLabel htmlFor="reply">Your reply</FieldLabel>
              <Textarea
                id="reply"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your reply to the customer…"
                className="min-h-[88px] bg-card border-border resize-none"
                disabled={sending}
              />
              <div className="flex items-center justify-between gap-2 mt-1">
                <p className="text-xs text-muted-foreground">
                  Replies are saved to the thread and emailed to the customer.
                </p>
                <Button
                  type="button"
                  onClick={sendReply}
                  disabled={sending || !reply.trim()}
                  className="h-11 px-5 gap-2"
                >
                  {sending ? (
                    <Spinner className="size-4" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Send
                </Button>
              </div>
            </Field>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
