"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { PLANS } from "@/lib/data";
import type { Subscription } from "@/lib/types";

export default function SubscriptionPage() {
  const { data, loading, error, refetch } = useFetch<{ subscription: Subscription | null }>("/api/subscriptions?XTransformPort=3000");
  const [acting, setActing] = useState(false);
  const sub = data?.subscription;

  const choosePlan = async (plan: string) => {
    setActing(true);
    try {
      const res = await fetch("/api/subscriptions?XTransformPort=3000", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan, action: "create" }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success(`Subscribed to ${plan} plan!`);
      refetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setActing(false); }
  };

  const manage = async (action: "pause" | "resume" | "cancel") => {
    if (!sub) return;
    setActing(true);
    try {
      const res = await fetch(`/api/subscriptions/${sub.id}?XTransformPort=3000`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      toast.success(`Subscription ${action === "cancel" ? "cancelled" : action + "d"}`);
      refetch();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
    finally { setActing(false); }
  };

  if (loading) return <Loading label="Loading subscription…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {sub && sub.status !== "CANCELLED" ? (
        <Card className="rounded-2xl bg-midnight text-white border-0 p-6 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 size-56 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="size-14 rounded-2xl bg-gradient-to-br from-warning to-warning grid place-items-center"><Crown className="size-7 text-midnight" /></div>
                <div>
                  <h3 className="font-display text-2xl font-medium">{sub.plan} Plan</h3>
                  <p className="text-sm text-white/55">{sub.washesLimit === -1 ? "Unlimited washes" : `${sub.washesLimit} washes / month`} · {sub.status} · renews {new Date(sub.nextBilling).toLocaleDateString("en", { day: "numeric", month: "short" })}</p>
                </div>
              </div>
              <div className="text-right"><p className="font-display text-3xl font-medium text-gold-gradient">AED {sub.pricePerMonth}</p><p className="text-xs text-white/50">per month</p></div>
            </div>
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-white/50">Usage this cycle</span><span className="font-medium">{sub.washesUsed} / {sub.washesLimit === -1 ? "∞" : sub.washesLimit} washes</span></div>
              <Progress value={sub.washesLimit === -1 ? 30 : (sub.washesUsed / sub.washesLimit) * 100} className="h-2.5 bg-white/10 [&>div]:bg-gold-gradient" />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {sub.status === "ACTIVE" ? (
                <Button disabled={acting} onClick={() => manage("pause")} variant="outline" className="rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">Pause subscription</Button>
              ) : (
                <Button disabled={acting} onClick={() => manage("resume")} className="rounded-full bg-gold-gradient text-midnight font-semibold">Resume</Button>
              )}
              <Button disabled={acting} onClick={() => manage("cancel")} variant="ghost" className="rounded-full text-destructive hover:bg-destructive/10">Cancel</Button>
            </div>
          </div>
        </Card>
      ) : null}

      <div>
        <h3 className="font-medium mb-4">{sub && sub.status !== "CANCELLED" ? "Switch plan" : "Choose a plan"}</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {PLANS.map((p) => {
            const isCurrent = sub?.plan === p.slug.toUpperCase() && sub?.status !== "CANCELLED";
            return (
              <Card key={p.slug} className={cn("rounded-2xl p-5 border", p.popular ? "border-gold bg-gold/5" : "border-border bg-card")}>
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-lg font-medium">{p.name}</h4>
                  {p.popular && <Badge className="bg-gold-gradient text-midnight border-0 text-[9px]">POPULAR</Badge>}
                </div>
                <p className="font-display text-3xl font-medium mt-2">AED {p.price}<span className="text-sm text-muted-foreground">/mo</span></p>
                <p className="text-xs text-muted-foreground mt-1">{p.washes}</p>
                <Button disabled={acting || isCurrent} onClick={() => choosePlan(p.slug.toUpperCase())} className={cn("w-full mt-4 rounded-full", isCurrent ? "bg-soft text-muted-foreground" : p.popular ? "bg-gold-gradient text-midnight" : "bg-midnight text-white")}>
                  {isCurrent ? "Current plan" : "Choose"}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
