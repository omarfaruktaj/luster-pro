"use client";

import { useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, Car, MapPin, CalendarClock, CreditCard, User, Phone, Mail,
  DollarSign, Clock, Hash, FileText, Activity, ShieldCheck, Ban, RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { SERVICE_LABELS } from "../../_components/constants";

interface BookingDetail {
  id: string;
  reference: string;
  customerId: string | null;
  vehicleType: string;
  vehicleId: string | null;
  serviceName: string;
  addonsJson: string;
  location: string;
  area: string | null;
  scheduledAt: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  basePrice: number;
  addonsPrice: number;
  surcharge: number;
  discount: number;
  total: number;
  paymentIntentId: string | null;
  recurring: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  customer: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    role: string;
    status: string;
    loyaltyPoints: number;
  } | null;
}

interface AuditLog {
  id: string;
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  metadata: string;
  createdAt: string;
}

const statusColor: Record<string, string> = {
  CONFIRMED: "border-gold/40 text-gold",
  COMPLETED: "border-success/40 text-success",
  IN_PROGRESS: "border-info/40 text-info",
  PENDING: "border-muted-foreground/40 text-muted-foreground",
  CANCELLED: "border-destructive/40 text-destructive",
};

const payStatusColor: Record<string, string> = {
  PAID: "border-success/40 text-success",
  PENDING: "border-gold/40 text-gold",
  FAILED: "border-destructive/40 text-destructive",
  REFUNDED: "border-info/40 text-info",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en", {
    day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, refetch } = useFetch<{ booking: BookingDetail; auditLogs: AuditLog[] }>(
    `/api/admin/bookings/${id}?XTransformPort=3000`
  );
  const [updating, setUpdating] = useState(false);

  const booking = data?.booking;
  const auditLogs = data?.auditLogs ?? [];

  const updateStatus = async (newStatus: string) => {
    setUpdating(true);
    try {
      const res = await fetch("/api/admin/bookings?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Booking marked ${newStatus}`);
      refetch();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loading label="Loading booking…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!booking) return <EmptyState title="Booking not found" desc="This booking may have been deleted." />;

  const addons: string[] = booking.addonsJson ? JSON.parse(booking.addonsJson) : [];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      {/* Back link + header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/bookings">
          <Button variant="ghost" size="sm" className="gap-1.5 rounded-full">
            <ArrowLeft className="size-4" /> Back to bookings
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-medium">#{booking.reference}</h1>
            <Badge variant="outline" className={cn("text-xs", statusColor[booking.status])}>{booking.status}</Badge>
            <Badge variant="outline" className={cn("text-xs", payStatusColor[booking.paymentStatus])}>{booking.paymentStatus}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Created {fmtDate(booking.createdAt)} · Updated {fmtDate(booking.updatedAt)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select disabled={updating} value={booking.status} onValueChange={updateStatus}>
            <SelectTrigger className="w-[160px] h-10 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
              <SelectItem value="COMPLETED">Completed</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: Main details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Service & Vehicle */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4 flex items-center gap-2"><Car className="size-4 text-gold" /> Service & Vehicle</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <DetailRow icon={FileText} label="Service" value={SERVICE_LABELS[booking.serviceName] || booking.serviceName} />
              <DetailRow icon={Car} label="Vehicle type" value={booking.vehicleType} />
              <DetailRow icon={Clock} label="Duration" value="~45 min" />
              <DetailRow icon={RefreshCw} label="Recurring" value={booking.recurring === "none" ? "One-time" : booking.recurring} />
            </div>
            {addons.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">Add-ons</p>
                <div className="flex flex-wrap gap-2">
                  {addons.map((a) => (
                    <Badge key={a} variant="outline" className="text-[10px]">{a.replace(/-/g, " ")}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Location & Schedule */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4 flex items-center gap-2"><MapPin className="size-4 text-gold" /> Location & Schedule</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <DetailRow icon={MapPin} label="Area" value={(booking.area || "—").replace(/-/g, " ")} />
              <DetailRow icon={CalendarClock} label="Scheduled" value={fmtDate(booking.scheduledAt)} />
              <DetailRow icon={MapPin} label="Address" value={booking.location || "—"} />
              <DetailRow icon={FileText} label="Notes" value={booking.notes || "—"} />
            </div>
          </Card>

          {/* Payment */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4 flex items-center gap-2"><DollarSign className="size-4 text-gold" /> Payment Breakdown</h3>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Base price</span><span>AED {booking.basePrice}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Add-ons</span><span>AED {booking.addonsPrice}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Surcharges</span><span>AED {booking.surcharge}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-success">−AED {booking.discount}</span></div>
              <div className="flex justify-between pt-2 border-t border-border font-medium"><span>Total (incl. VAT)</span><span className="text-gold font-display text-lg">AED {booking.total}</span></div>
              <div className="flex justify-between mt-2"><span className="text-muted-foreground">Method</span><span>{booking.paymentMethod}</span></div>
              {booking.paymentIntentId && (
                <div className="flex justify-between"><span className="text-muted-foreground">Payment intent</span><span className="font-mono text-xs">{booking.paymentIntentId}</span></div>
              )}
            </div>
          </Card>

          {/* Audit log */}
          {auditLogs.length > 0 && (
            <Card className="rounded-2xl border-border p-6">
              <h3 className="font-medium mb-4 flex items-center gap-2"><Activity className="size-4 text-gold" /> Activity Log</h3>
              <div className="flex flex-col gap-3">
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 text-sm">
                    <div className="size-7 rounded-lg bg-soft border border-border grid place-items-center shrink-0 mt-0.5">
                      <ShieldCheck className="size-3.5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{log.action.replace(/_/g, " ").toLowerCase()}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(log.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right: Customer sidebar */}
        <div className="flex flex-col gap-6">
          {booking.customer ? (
            <Card className="rounded-2xl border-border p-6">
              <h3 className="font-medium mb-4 flex items-center gap-2"><User className="size-4 text-gold" /> Customer</h3>
              <Link href={`/admin/customers/${booking.customer.id}`} className="block">
                <div className="flex items-center gap-3 mb-4 hover:bg-secondary rounded-xl p-2 -m-2 transition-colors">
                  <div className="size-11 rounded-full bg-midnight text-gold grid place-items-center font-medium shrink-0">
                    {(booking.customer.name || booking.customer.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate hover:text-gold transition-colors">{booking.customer.name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground truncate">{booking.customer.email}</p>
                  </div>
                </div>
              </Link>
              <div className="flex flex-col gap-3 text-sm">
                <DetailRow icon={Phone} label="Phone" value={booking.customer.phone || "—"} />
                <DetailRow icon={Mail} label="Email" value={booking.customer.email} />
                <DetailRow icon={ShieldCheck} label="Role" value={booking.customer.role} />
                <DetailRow icon={Activity} label="Status" value={booking.customer.status} />
                <DetailRow icon={Hash} label="Loyalty points" value={String(booking.customer.loyaltyPoints)} />
              </div>
              <Link href={`/admin/customers/${booking.customer.id}`}>
                <Button variant="outline" size="sm" className="w-full mt-4 rounded-full gap-1.5">
                  View customer profile
                </Button>
              </Link>
            </Card>
          ) : (
            <Card className="rounded-2xl border-border p-6">
              <h3 className="font-medium mb-4 flex items-center gap-2"><User className="size-4 text-gold" /> Customer</h3>
              <p className="text-sm text-muted-foreground">Customer account has been anonymised (GDPR). Booking records are retained for accounting.</p>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="size-4 text-muted-foreground shrink-0 mt-0.5" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium break-words">{value}</p>
      </div>
    </div>
  );
}
