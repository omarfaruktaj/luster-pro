"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CalendarClock, CheckCircle2, Star, Wallet, Clock, Car, Crown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/lib/client/store";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/config/site";
import type { Booking, Subscription } from "@/lib/types";
import { SERVICE_LABELS } from "./_components/constants";
import { StatCard } from "./_components/stat-card";

export default function OverviewPage() {
  const { user, setBookingOpen } = useApp();
  const { data: bookingsData, loading: bLoading, error: bError, refetch: refetchBookings } = useFetch<{ bookings: Booking[] }>("/api/bookings?XTransformPort=3000");
  const { data: subData } = useFetch<{ subscription: Subscription | null }>("/api/subscriptions?XTransformPort=3000");

  const bookings = bookingsData?.bookings ?? [];
  const upcoming = bookings.filter((b) => b.status === "CONFIRMED").sort((a, b) => +new Date(a.scheduledAt) - +new Date(b.scheduledAt));
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const nextBooking = upcoming[0];
  const sub = subData?.subscription;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CalendarClock} label="Upcoming" value={String(upcoming.length)} sub={nextBooking ? new Date(nextBooking.scheduledAt).toLocaleDateString("en", { day: "numeric", month: "short" }) : "none"} accent />
        <StatCard icon={CheckCircle2} label="Completed" value={String(completed.length)} sub="all time" />
        <StatCard icon={Star} label="Loyalty points" value={String(user?.loyaltyPoints ?? 0)} sub={`AED ${Math.floor((user?.loyaltyPoints ?? 0) / 100)} to redeem`} />
        <StatCard icon={Wallet} label="Spent" value={`AED ${completed.reduce((s, b) => s + b.total, 0)}`} sub="completed bookings" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium">Next appointment</h3>
            {nextBooking && <Badge className="bg-gold/15 text-gold border-0">Confirmed</Badge>}
          </div>
          {nextBooking ? (
            <div className="flex items-center gap-4 p-4 rounded-xl bg-soft border border-border">
              <div className="size-14 rounded-2xl bg-midnight grid place-items-center">
                <Car className="size-7 text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{SERVICE_LABELS[nextBooking.serviceName] || nextBooking.serviceName}</p>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Clock className="size-3.5" /> {new Date(nextBooking.scheduledAt).toLocaleString("en", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{nextBooking.location} · #{nextBooking.reference}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-display text-xl font-medium">AED {nextBooking.total}</p>
              </div>
            </div>
          ) : (
            <EmptyState title="No upcoming bookings" desc="Book your next service in under 60 seconds." action={<Button size="sm" onClick={() => setBookingOpen(true)} className="rounded-full bg-midnight text-white">Book now</Button>} />
          )}
        </Card>

        <Card className="rounded-2xl bg-midnight text-white border-0 p-5">
          <div className="flex items-center gap-2 mb-1">
            <Crown className="size-5 text-gold" />
            <h3 className="font-medium">{sub ? sub.plan : "No plan"}</h3>
          </div>
          <p className="text-xs text-white/55 mb-4">{sub ? `${sub.washesLimit === -1 ? "Unlimited" : sub.washesLimit} washes / month` : "Subscribe to save up to 38%"}</p>
          {sub ? (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Used this month</span>
                  <span className="font-medium">{sub.washesUsed} / {sub.washesLimit === -1 ? "∞" : sub.washesLimit}</span>
                </div>
                <Progress value={sub.washesLimit === -1 ? 30 : (sub.washesUsed / sub.washesLimit) * 100} className="h-2 bg-white/10 [&>div]:bg-gold-gradient" />
              </div>
              <Link href={`${ROUTES.portal}/subscription`}>
                <Button size="sm" variant="outline" className="w-full mt-4 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">Manage plan</Button>
              </Link>
            </>
          ) : (
            <Link href={`${ROUTES.portal}/subscription`}>
              <Button size="sm" className="w-full mt-4 rounded-full bg-gold-gradient text-midnight font-semibold">View plans</Button>
            </Link>
          )}
        </Card>
      </div>

      <Card className="rounded-2xl border-border p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium">Recent activity</h3>
          <Link href={`${ROUTES.portal}/bookings`} className="text-sm text-gold hover:underline">View all</Link>
        </div>
        {bLoading ? <Loading label="Loading bookings…" /> : bError ? (
          <ErrorState message={bError} onRetry={() => refetchBookings()} />
        ) : bookings.length === 0 ? (
          <EmptyState title="No bookings yet" desc="Your booking history will appear here." />
        ) : (
          <div className="space-y-2">
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors">
                <div className="size-9 rounded-lg bg-soft border border-border grid place-items-center"><CheckCircle2 className="size-4 text-gold" /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{SERVICE_LABELS[b.serviceName] || b.serviceName} · {b.vehicleType}</p>
                  <p className="text-xs text-muted-foreground">{new Date(b.scheduledAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })} · #{b.reference}</p>
                </div>
                <Badge variant="outline" className={cn("text-[10px]", b.status === "COMPLETED" ? "border-success/40 text-success" : "border-gold/40 text-gold")}>{b.status}</Badge>
                <span className="text-sm font-medium w-16 text-right">AED {b.total}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
