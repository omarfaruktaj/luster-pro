"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { Car, Ban, CalendarClock, Loader2, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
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
import { useApp } from "@/lib/client/store";
import { useFetch, useInvalidate } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Booking } from "@/lib/types";
import { SERVICE_LABELS } from "../_components/constants";

export default function BookingsPage() {
  const { data, loading, error, refetch } = useFetch<{ bookings: Booking[] }>("/api/bookings?XTransformPort=3000");
  const invalidate = useInvalidate();
  const { user } = useApp();
  const [filter, setFilter] = useState("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState("");
  const [rescheduleSaving, setRescheduleSaving] = useState(false);

  // Review state
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSaving, setReviewSaving] = useState(false);
  // Track which bookings have been reviewed (in this session)
  const [reviewedBookings, setReviewedBookings] = useState<Set<string>>(new Set());

  const bookings = data?.bookings ?? [];
  const filtered = filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  const cancel = (b: Booking) => {
    setCancelBooking(b);
  };

  // Mutation: cancel a booking
  const cancelMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const res = await fetch(`/api/bookings/${bookingId}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
        credentials: "include",
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to cancel booking");
      return bookingId;
    },
    onSuccess: () => {
      toast.success("Booking cancelled");
      invalidate("/api/bookings");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to cancel booking"),
  });

  const confirmCancel = async () => {
    const b = cancelBooking;
    if (!b) return;
    setCancelling(true);
    setBusyId(b.id);
    cancelMutation.mutate(b.id, {
      onSettled: () => {
        setCancelling(false);
        setBusyId(null);
        setCancelBooking(null);
      },
    });
  };

  const openReschedule = (b: Booking) => {
    const d = new Date(b.scheduledAt);
    d.setSeconds(0, 0);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
    setRescheduleAt(local);
    setRescheduleTarget(b);
  };

  // Mutation: reschedule a booking
  const rescheduleMutation = useMutation({
    mutationFn: async ({ bookingId, scheduledAt }: { bookingId: string; scheduledAt: string }) => {
      const res = await fetch(`/api/bookings/${bookingId}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reschedule", scheduledAt }),
        credentials: "include",
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to reschedule booking");
      return bookingId;
    },
    onSuccess: () => {
      toast.success("Booking rescheduled");
      invalidate("/api/bookings");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Failed to reschedule booking"),
  });

  const submitReschedule = async () => {
    if (!rescheduleTarget || !rescheduleAt) return;
    setRescheduleSaving(true);
    const scheduledAt = new Date(rescheduleAt).toISOString();
    rescheduleMutation.mutate(
      { bookingId: rescheduleTarget.id, scheduledAt },
      {
        onSettled: () => {
          setRescheduleSaving(false);
          setRescheduleTarget(null);
        },
      },
    );
  };

  const openReview = (b: Booking) => {
    setReviewTarget(b);
    setReviewRating(5);
    setReviewComment("");
  };

  const submitReview = async () => {
    if (!reviewTarget) return;
    if (reviewComment.trim().length < 10) {
      toast.error("Please write at least 10 characters");
      return;
    }
    setReviewSaving(true);
    try {
      const res = await fetch("/api/reviews?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: user?.name || "Customer",
          authorRole: "Customer",
          rating: reviewRating,
          comment: reviewComment,
          area: reviewTarget.area || undefined,
        }),
        credentials: "include",
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed to submit review");
      toast.success("Thank you for your review!");
      setReviewedBookings((s) => new Set(s).add(reviewTarget.id));
      setReviewTarget(null);
      setReviewComment("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit review");
    } finally {
      setReviewSaving(false);
    }
  };

  if (loading) return <Loading label="Loading your bookings…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (bookings.length === 0)
    return (
      <EmptyState
        title="No bookings yet"
        desc="Book your first service in under 60 seconds."
        action={<Button onClick={() => useApp.getState().setBookingOpen(true)} className="rounded-full bg-midnight text-white">Book now</Button>}
      />
    );

  const statuses = ["ALL", "CONFIRMED", "COMPLETED", "CANCELLED"];
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex gap-2 mb-4 flex-wrap">
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={cn("px-4 py-2 rounded-full text-sm font-medium border transition-all", filter === s ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40")}>{s}</button>
        ))}
      </div>
      <Card className="rounded-2xl border-border p-5">
        <div className="space-y-2">
          {filtered.map((b) => {
            const canCancel = b.status === "CONFIRMED" || b.status === "PENDING";
            const canReschedule = b.status === "CONFIRMED";
            const canReview = b.status === "COMPLETED" && !reviewedBookings.has(b.id);
            const isBusy = busyId === b.id;
            return (
              <div key={b.id} className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-soft border border-border hover:border-midnight/30 transition-colors">
                <div className="size-11 rounded-xl bg-midnight grid place-items-center shrink-0"><Car className="size-5 text-gold" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium">{SERVICE_LABELS[b.serviceName] || b.serviceName}</p>
                    <Badge variant="outline" className={cn("text-[10px]", b.status === "COMPLETED" ? "border-success/40 text-success" : b.status === "CONFIRMED" ? "border-gold/40 text-gold" : "border-destructive/40 text-destructive")}>{b.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{b.vehicleType}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(b.scheduledAt).toLocaleString("en", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · #{b.reference}</p>
                </div>
                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <span className="font-display text-lg font-medium">AED {b.total}</span>
                  {b.paymentStatus === "PAID" ? <span className="text-[10px] text-success">Paid</span> : <span className="text-[10px] text-gold">Pay on completion</span>}
                </div>
                {(canCancel || canReschedule || canReview) && (
                  <div className="flex items-center gap-2 mt-1 sm:mt-0 sm:ml-2 flex-wrap">
                    {canReview && (
                      <Button
                        size="sm"
                        onClick={() => openReview(b)}
                        disabled={isBusy}
                        aria-label={`Leave a review for booking ${b.reference}`}
                        className="rounded-full bg-gold-gradient text-midnight font-medium gap-1.5"
                      >
                        <Star className="size-3.5 fill-midnight" /> Leave Review
                      </Button>
                    )}
                    {canReschedule && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openReschedule(b)}
                        disabled={isBusy}
                        aria-label={`Reschedule booking ${b.reference}`}
                        className="rounded-full border-midnight hover:bg-midnight hover:text-white gap-1.5"
                      >
                        <CalendarClock className="size-3.5" /> Reschedule
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => cancel(b)}
                        disabled={isBusy}
                        aria-label={`Cancel booking ${b.reference}`}
                        className="rounded-full border-destructive/40 text-destructive hover:bg-destructive hover:text-white hover:border-destructive gap-1.5"
                      >
                        {isBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Ban className="size-3.5" />} Cancel
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Review dialog */}
      <Dialog open={!!reviewTarget} onOpenChange={(o) => !o && !reviewSaving && setReviewTarget(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] rounded-2xl border-border">
          <DialogHeader>
            <DialogTitle>Rate your service</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-3">
                How was your {SERVICE_LABELS[reviewTarget?.serviceName || ""] || "service"} experience?
              </p>
              {/* Star rating selector */}
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "size-8 transition-colors",
                        star <= reviewRating ? "text-gold fill-gold" : "text-muted-foreground/30"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="review-comment">Your review</Label>
              <Textarea
                id="review-comment"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Tell us about your experience… (min 10 characters)"
                className="bg-soft border-border min-h-[100px] resize-none"
                maxLength={2000}
              />
              <p className="text-xs text-muted-foreground">{reviewComment.length}/2000 characters</p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setReviewTarget(null)}
              disabled={reviewSaving}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submitReview}
              disabled={reviewSaving || reviewComment.trim().length < 10}
              className="rounded-full bg-midnight text-white gap-1.5"
            >
              {reviewSaving ? <Loader2 className="size-4 animate-spin" /> : <Star className="size-4" />}
              {reviewSaving ? "Submitting…" : "Submit review"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule dialog */}
      <Dialog open={!!rescheduleTarget} onOpenChange={(o) => !o && !rescheduleSaving && setRescheduleTarget(null)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] rounded-2xl border-border">
          <DialogHeader>
            <DialogTitle>Reschedule booking</DialogTitle>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="reschedule-at">New date &amp; time</Label>
            <Input
              id="reschedule-at"
              type="datetime-local"
              value={rescheduleAt}
              onChange={(e) => setRescheduleAt(e.target.value)}
              className="bg-soft border-border h-11"
            />
            <p className="text-xs text-muted-foreground">Pick a new slot at least 1 hour from now.</p>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRescheduleTarget(null)}
              disabled={rescheduleSaving}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submitReschedule}
              disabled={rescheduleSaving || !rescheduleAt}
              className="rounded-full bg-midnight text-white gap-1.5"
            >
              {rescheduleSaving ? <Loader2 className="size-4 animate-spin" /> : <CalendarClock className="size-4" />}
              {rescheduleSaving ? "Saving…" : "Confirm reschedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel booking confirmation */}
      <AlertDialog
        open={!!cancelBooking}
        onOpenChange={(o) => !o && !cancelling && setCancelBooking(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Cancel booking #{cancelBooking?.reference}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Free up to 4h before the slot. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={cancelling}>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                confirmCancel();
              }}
              disabled={cancelling}
              className="bg-destructive text-white hover:bg-destructive"
            >
              {cancelling ? "Cancelling…" : "Yes, cancel booking"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
