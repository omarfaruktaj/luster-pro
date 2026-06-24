"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { SERVICE_LABELS } from "../../_components/constants";

interface CalendarBooking {
  id: string;
  reference: string;
  serviceName: string;
  scheduledAt: string;
  status: string;
  area: string | null;
  total: number;
  customer: { name: string | null; phone: string | null } | null;
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7am – 8pm

const statusColor: Record<string, string> = {
  CONFIRMED: "border-gold/40 text-gold bg-gold/5",
  COMPLETED: "border-success/40 text-success bg-success/5",
  IN_PROGRESS: "border-info/40 text-info bg-info/5",
  PENDING: "border-muted-foreground/40 text-muted-foreground bg-muted/5",
  CANCELLED: "border-destructive/40 text-destructive bg-destructive/5",
};

export default function CalendarPage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const dateStr = today.toISOString().split("T")[0];
  const { data, loading, error, refetch } = useFetch<{ bookings: CalendarBooking[] }>(
    `/api/admin/bookings/calendar?XTransformPort=3000&date=${dateStr}`
  );

  const bookings = data?.bookings ?? [];

  // Group bookings by day-of-week (0-6)
  const days = useMemo(() => {
    const daysArr: { date: Date; bookings: CalendarBooking[] }[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const dayBookings = bookings.filter((b) => {
        const bDate = new Date(b.scheduledAt);
        return bDate.toDateString() === d.toDateString();
      });
      daysArr.push({ date: d, bookings: dayBookings });
    }
    return daysArr;
  }, [today, bookings]);

  const weekLabel = `${days[0]?.date.toLocaleDateString("en", { day: "numeric", month: "short" })} – ${days[6]?.date.toLocaleDateString("en", { day: "numeric", month: "short" })}`;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
      {/* Week navigation */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Calendar className="size-5 text-gold" />
          <div>
            <h2 className="font-display text-lg font-medium">{weekLabel}</h2>
            <p className="text-xs text-muted-foreground">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} this week</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWeekOffset((w) => w - 1)} className="gap-1 rounded-full">
            <ChevronLeft className="size-4" /> Prev
          </Button>
          <Button variant="outline" size="sm" onClick={() => setWeekOffset(0)} className="rounded-full">
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={() => setWeekOffset((w) => w + 1)} className="gap-1 rounded-full">
            Next <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {loading ? (
        <Loading label="Loading calendar…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings this week" desc="Bookings will appear here as they're scheduled." />
      ) : (
        <Card className="rounded-2xl border-border p-0 overflow-hidden">
          <div className="overflow-x-auto">
            {/* Calendar grid */}
            <div className="grid grid-cols-[60px_repeat(7,1fr)] min-w-[900px]">
              {/* Header row */}
              <div className="border-b border-border p-2 text-xs text-muted-foreground text-right">Time</div>
              {days.map((day, i) => {
                const isToday = day.date.toDateString() === new Date().toDateString();
                return (
                  <div key={i} className={cn("border-b border-l border-border p-2 text-center", isToday && "bg-gold/5")}>
                    <p className="text-xs text-muted-foreground uppercase">{day.date.toLocaleDateString("en", { weekday: "short" })}</p>
                    <p className={cn("font-medium text-sm", isToday && "text-gold")}>{day.date.getDate()}</p>
                  </div>
                );
              })}

              {/* Time slots */}
              {HOURS.map((hour) => (
                <div key={`hour-${hour}`} className="contents">
                  <div key={`time-${hour}`} className="border-b border-border p-2 text-xs text-muted-foreground text-right">
                    {hour}:00
                  </div>
                  {days.map((day, dayIdx) => {
                    const hourBookings = day.bookings.filter((b) => {
                      const bDate = new Date(b.scheduledAt);
                      return bDate.getHours() === hour;
                    });
                    return (
                      <div key={`slot-${hour}-${dayIdx}`} className="border-b border-l border-border p-1 min-h-[60px]">
                        {hourBookings.map((b) => (
                          <div
                            key={b.id}
                            className={cn("rounded-lg border p-1.5 mb-1 text-[10px] cursor-pointer hover:shadow-sm transition-shadow", statusColor[b.status])}
                            title={`${b.reference} · ${b.customer?.name || "Guest"} · AED ${b.total}`}
                          >
                            <p className="font-mono text-[9px] opacity-70">{b.reference}</p>
                            <p className="font-medium truncate">{SERVICE_LABELS[b.serviceName] || b.serviceName}</p>
                            <p className="truncate opacity-70">{b.customer?.name || "Guest"}</p>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </motion.div>
  );
}
