"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Gift } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/lib/client/store";
import { toast } from "sonner";

export default function RewardsPage() {
  const { user, setUser } = useApp();
  const [redeeming, setRedeeming] = useState(false);
  const points = user?.loyaltyPoints ?? 0;
  const redeemValue = Math.floor(points / 500) * 10;

  const redeem = async () => {
    if (points < 500) return;
    setRedeeming(true);
    try {
      const res = await fetch("/api/loyalty/redeem?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points: Math.floor(points / 500) * 500 }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Failed to redeem");
      setUser({ ...user!, loyaltyPoints: user!.loyaltyPoints - Math.floor(points / 500) * 500 });
      toast.success(`Redeemed AED ${d.valueAED}! Your discount will be applied to your next booking.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to redeem");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="rounded-2xl bg-midnight text-white border-0 p-6 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 size-48 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-2"><Star className="size-5 text-gold" fill="currentColor" /><h3 className="font-medium">Loyalty Points</h3></div>
            <p className="font-display text-4xl font-medium text-gold-gradient">{points}</p>
            <p className="text-sm text-white/55 mt-1">500 pts = AED 10 redemption · AED {redeemValue} available</p>
            <Progress value={Math.min((points % 500) / 500 * 100, 100)} className="h-2.5 mt-4 bg-white/10 [&>div]:bg-gold-gradient" />
            <p className="text-xs text-white/40 mt-2">{500 - (points % 500)} pts to next tier reward</p>
            <Button onClick={redeem} disabled={points < 500 || redeeming} className="w-full mt-5 rounded-full bg-gold-gradient text-midnight font-semibold">
              {redeeming ? "Redeeming…" : `Redeem AED ${redeemValue}`}
            </Button>
          </div>
        </Card>
        <Card className="rounded-2xl border-border p-6">
          <div className="flex items-center gap-2 mb-2"><Gift className="size-5 text-gold" /><h3 className="font-medium">Refer &amp; Earn</h3></div>
          <p className="text-sm text-muted-foreground mt-1">Give AED 30, get AED 30 when they book.</p>
          <div className="mt-4 p-3 rounded-xl bg-soft border border-border flex items-center justify-between">
            <code className="font-mono text-gold font-medium">{user?.referralCode || "—"}</code>
            <Button size="sm" variant="ghost" className="text-xs" onClick={() => { navigator.clipboard?.writeText(user?.referralCode || ""); toast.success("Referral code copied"); }}>Copy</Button>
          </div>
          <p className="text-xs text-muted-foreground mt-3">Share your code with friends — earn when they complete their first wash.</p>
        </Card>
      </div>
    </motion.div>
  );
}
