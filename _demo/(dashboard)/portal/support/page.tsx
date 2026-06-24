"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { LifeBuoy, Bell, FileText, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { CONTACT } from "@/config/site";
import type { SupportTicket } from "@/lib/types";

export default function SupportPage() {
  const { data, loading, error, refetch } = useFetch<{ tickets: SupportTicket[] }>("/api/support?XTransformPort=3000");
  const [form, setForm] = useState({ subject: "", message: "", priority: "NORMAL" });
  const [submitting, setSubmitting] = useState(false);
  const tickets = data?.tickets ?? [];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/support?XTransformPort=3000", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success("Ticket created — we'll reply soon");
      setForm({ subject: "", message: "", priority: "NORMAL" });
      refetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setSubmitting(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border p-5"><LifeBuoy className="size-5 text-gold mb-3" /><p className="text-xs text-muted-foreground">WhatsApp</p><p className="font-medium">{CONTACT.whatsappDisplay}</p><p className="text-xs text-gold mt-1">Avg reply 2 min</p></Card>
        <Card className="rounded-2xl border-border p-5"><Bell className="size-5 text-gold mb-3" /><p className="text-xs text-muted-foreground">Call us</p><p className="font-medium">{CONTACT.phoneDisplay}</p><p className="text-xs text-gold mt-1">{CONTACT.hours}</p></Card>
        <Card className="rounded-2xl border-border p-5"><FileText className="size-5 text-gold mb-3" /><p className="text-xs text-muted-foreground">Email</p><p className="font-medium">{CONTACT.email}</p><p className="text-xs text-gold mt-1">Reply within 1h</p></Card>
      </div>

      <Card className="rounded-2xl border-border p-6">
        <h3 className="font-medium mb-4">Open a new ticket</h3>
        <form onSubmit={submit} className="space-y-3.5">
          <div className="space-y-1.5"><Label>Subject</Label><Input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Briefly describe your issue" className="bg-soft border-border h-11" /></div>
          <div className="space-y-1.5"><Label>Message</Label><Textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={4} placeholder="Provide details…" className="bg-soft border-border resize-none" /></div>
          <div className="space-y-1.5">
            <Label>Priority</Label>
            <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
              <SelectTrigger className="bg-soft border-border h-11"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="NORMAL">Normal</SelectItem><SelectItem value="HIGH">High</SelectItem><SelectItem value="URGENT">Urgent</SelectItem></SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={submitting} className="rounded-full bg-midnight text-white h-12 hover:bg-midnight-2 gap-2">{submitting ? "Submitting…" : <>Submit ticket <Sparkles className="size-4" /></>}</Button>
        </form>
      </Card>

      <Card className="rounded-2xl border-border p-5">
        <h3 className="font-medium mb-4">Your tickets {loading ? "" : `(${tickets.length})`}</h3>
        {loading ? <Loading label="Loading tickets…" /> : error ? (
          <ErrorState message={error} onRetry={() => refetch()} />
        ) : tickets.length === 0 ? (
          <EmptyState title="No tickets" desc="Your support requests will appear here." />
        ) : (
          <div className="space-y-2">
            {tickets.map((t) => (
              <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft border border-border">
                <div className="size-9 rounded-lg bg-soft border border-border grid place-items-center"><LifeBuoy className="size-4 text-gold" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{t.subject}</p>
                  <p className="text-xs text-muted-foreground truncate">{new Date(t.createdAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })} · {t.priority}</p>
                </div>
                <Badge variant="outline" className={cn("text-[10px]", t.status === "OPEN" ? "border-gold/40 text-gold" : t.status === "RESOLVED" ? "border-success/40 text-success" : "border-info/40 text-info")}>{t.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
