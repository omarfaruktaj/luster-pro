"use client";

import { useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft, User, Phone, Mail, ShieldCheck, Star, Hash, Calendar,
  Car, CreditCard, MessageSquare, MapPin, Activity, Ban, Pencil,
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

interface CustomerDetail {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  role: string;
  status: string;
  loyaltyPoints: number;
  loyaltyCreditAED: number;
  referralCode: string | null;
  twoFactorEnabled: boolean;
  createdAt: string;
}

interface BookingItem {
  id: string; reference: string; serviceName: string; vehicleType: string;
  scheduledAt: string; status: string; total: number; paymentStatus: string;
}

interface VehicleItem { id: string; make: string; model: string; year: number | null; plate: string | null; type: string; }
interface TicketItem { id: string; subject: string; status: string; priority: string; createdAt: string; }
interface AddressItem { id: string; label: string; address: string; area: string | null; isDefault: boolean; }
interface LeadItem { id: string; interest: string | null; status: string; score: number; createdAt: string; }
interface AuditItem { id: string; action: string; createdAt: string; metadata: string; }

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

const statusColor: Record<string, string> = {
  ACTIVE: "border-success/40 text-success",
  SUSPENDED: "border-gold/40 text-gold",
  BANNED: "border-destructive/40 text-destructive",
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, loading, error, refetch } = useFetch<{
    user: CustomerDetail;
    bookings: BookingItem[];
    vehicles: VehicleItem[];
    subscriptions: unknown[];
    tickets: TicketItem[];
    addresses: AddressItem[];
    leads: LeadItem[];
    auditLogs: AuditItem[];
  }>(`/api/admin/customers/${id}?XTransformPort=3000`);
  const [updating, setUpdating] = useState(false);

  const user = data?.user;
  const bookings = data?.bookings ?? [];
  const vehicles = data?.vehicles ?? [];
  const tickets = data?.tickets ?? [];
  const addresses = data?.addresses ?? [];
  const leads = data?.leads ?? [];
  const auditLogs = data?.auditLogs ?? [];

  const updateStatus = async (newStatus: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/customers/${id}?XTransformPort=3000`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      toast.success(`Customer is now ${newStatus.toLowerCase()}`);
      refetch();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Loading label="Loading customer…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!user) return <EmptyState title="Customer not found" desc="This user may have been deleted." />;

  const totalSpent = bookings.filter((b) => b.status === "COMPLETED").reduce((s, b) => s + b.total, 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      <Link href="/admin/customers">
        <Button variant="ghost" size="sm" className="gap-1.5 rounded-full">
          <ArrowLeft className="size-4" /> Back to customers
        </Button>
      </Link>

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="size-14 rounded-2xl bg-midnight text-gold grid place-items-center font-medium text-xl shrink-0">
            {(user.name || user.email).charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-medium">{user.name || "Unknown"}</h1>
              <Badge variant="outline" className={cn("text-xs", statusColor[user.status])}>{user.status}</Badge>
              <Badge variant="outline" className="text-xs">{user.role}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{user.email} · Joined {fmtDate(user.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select disabled={updating} value={user.status} onValueChange={updateStatus}>
            <SelectTrigger className="w-[140px] h-10 border-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
              <SelectItem value="BANNED">Banned</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KpiCard icon={Calendar} label="Bookings" value={String(bookings.length)} />
        <KpiCard icon={CreditCard} label="Total spent" value={`AED ${totalSpent.toLocaleString()}`} />
        <KpiCard icon={Star} label="Loyalty points" value={String(user.loyaltyPoints)} />
        <KpiCard icon={Car} label="Vehicles" value={String(vehicles.length)} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          {/* Contact info */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Contact information</h3>
            <div className="flex flex-col gap-3 text-sm">
              <Row icon={Mail} label="Email" value={user.email} />
              <Row icon={Phone} label="Phone" value={user.phone || "—"} />
              <Row icon={Hash} label="Referral code" value={user.referralCode || "—"} />
              <Row icon={ShieldCheck} label="2FA" value={user.twoFactorEnabled ? "Enabled" : "Disabled"} />
              <Row icon={Activity} label="Loyalty credit" value={`AED ${user.loyaltyCreditAED}`} />
            </div>
          </Card>

          {/* Bookings */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Booking history ({bookings.length})</h3>
            {bookings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No bookings yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {bookings.slice(0, 10).map((b) => (
                  <Link key={b.id} href={`/admin/bookings/${b.id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-secondary transition-colors">
                    <div className="size-9 rounded-lg bg-soft border border-border grid place-items-center shrink-0"><Car className="size-4 text-muted-foreground" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{SERVICE_LABELS[b.serviceName] || b.serviceName} · #{b.reference}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(b.scheduledAt)} · {b.status}</p>
                    </div>
                    <span className="font-medium text-sm shrink-0">AED {b.total}</span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Vehicles */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Vehicles ({vehicles.length})</h3>
            {vehicles.length === 0 ? (
              <p className="text-sm text-muted-foreground">No vehicles saved.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {vehicles.map((v) => (
                  <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft">
                    <div className="size-9 rounded-lg bg-midnight text-gold grid place-items-center shrink-0"><Car className="size-4" /></div>
                    <div>
                      <p className="font-medium text-sm">{v.make} {v.model}</p>
                      <p className="text-xs text-muted-foreground">{v.year || "—"} · {v.plate || "No plate"} · {v.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Addresses */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Saved addresses ({addresses.length})</h3>
            {addresses.length === 0 ? (
              <p className="text-sm text-muted-foreground">No saved addresses.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {addresses.map((a) => (
                  <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-soft">
                    <MapPin className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">{a.label}{a.isDefault && <span className="text-gold ml-2 text-xs">(default)</span>}</p>
                      <p className="text-xs text-muted-foreground">{a.address} · {a.area || "—"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Support tickets */}
          <Card className="rounded-2xl border-border p-6">
            <h3 className="font-medium mb-4">Support tickets ({tickets.length})</h3>
            {tickets.length === 0 ? (
              <p className="text-sm text-muted-foreground">No support tickets.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {tickets.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-soft">
                    <MessageSquare className="size-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{t.subject}</p>
                      <p className="text-xs text-muted-foreground">{t.status} · {t.priority} · {fmtDate(t.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Activity log */}
          {auditLogs.length > 0 && (
            <Card className="rounded-2xl border-border p-6">
              <h3 className="font-medium mb-4">Activity log ({auditLogs.length})</h3>
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto nice-scroll">
                {auditLogs.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 text-sm p-2 rounded-lg hover:bg-secondary">
                    <Activity className="size-3.5 text-muted-foreground shrink-0" />
                    <span className="font-medium">{a.action.replace(/_/g, " ").toLowerCase()}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{fmtDate(a.createdAt)}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function KpiCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <Card className="rounded-2xl border-border p-4 text-center">
      <Icon className="size-5 text-gold mx-auto mb-2" />
      <p className="font-display text-lg font-medium">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </Card>
  );
}

function Row({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon className="size-4 text-muted-foreground shrink-0" />
      <span className="text-muted-foreground w-28">{label}</span>
      <span className="font-medium break-words">{value}</span>
    </div>
  );
}
