"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Save, Clock, DollarSign, Percent, ToggleLeft, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useFetch } from "@/lib/client/use-fetch";
import { Loading, EmptyState, ErrorState } from "@/components/premium/states";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data, loading, error, refetch } = useFetch<{ settings: Record<string, string> }>(
    "/api/admin/settings?XTransformPort=3000"
  );
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Initialize form from fetched data (once)
  if (data && !initialized) {
    setForm(data.settings);
    setInitialized(true);
  }

  const settings = data?.settings ?? {};

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings?XTransformPort=3000", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: form }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Settings saved");
      refetch();
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const update = (key: string, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const toggleFeature = (key: string, current: string) => {
    update(key, current === "true" ? "false" : "true");
  };

  if (loading) return <Loading label="Loading settings…" />;
  if (error) return <ErrorState message={error} onRetry={() => refetch()} />;
  if (!data) return <EmptyState title="No settings" desc="Settings could not be loaded." />;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-6">
      {/* Business Operations */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <Clock className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">Business Operations</h3>
            <p className="text-xs text-muted-foreground">Operating hours, booking rules, surcharges</p>
          </div>
        </div>
        <FieldGroup>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="hours">Business hours</FieldLabel>
              <Input id="hours" value={form.business_hours ?? settings.business_hours ?? ""} onChange={(e) => update("business_hours", e.target.value)} className="h-11" placeholder="07:00-23:00" />
            </Field>
            <Field>
              <FieldLabel htmlFor="min_notice">Min booking notice (hours)</FieldLabel>
              <Input id="min_notice" type="number" value={form.min_booking_notice_hours ?? settings.min_booking_notice_hours ?? ""} onChange={(e) => update("min_booking_notice_hours", e.target.value)} className="h-11" placeholder="2" />
            </Field>
            <Field>
              <FieldLabel htmlFor="max_concurrent">Max concurrent bookings per area</FieldLabel>
              <Input id="max_concurrent" type="number" value={form.max_concurrent_bookings_per_area ?? settings.max_concurrent_bookings_per_area ?? ""} onChange={(e) => update("max_concurrent_bookings_per_area", e.target.value)} className="h-11" placeholder="3" />
            </Field>
          </div>
        </FieldGroup>
      </Card>

      {/* Pricing */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <DollarSign className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">Pricing & Surcharges</h3>
            <p className="text-xs text-muted-foreground">VAT, urgent/weekend surcharges, fleet discounts</p>
          </div>
        </div>
        <FieldGroup>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field>
              <FieldLabel htmlFor="vat">VAT rate (%)</FieldLabel>
              <Input id="vat" type="number" value={form.vat_rate ?? settings.vat_rate ?? ""} onChange={(e) => update("vat_rate", e.target.value)} className="h-11" placeholder="5" />
            </Field>
            <Field>
              <FieldLabel htmlFor="urgent">Urgent surcharge (%)</FieldLabel>
              <Input id="urgent" type="number" value={form.urgent_surcharge_percent ?? settings.urgent_surcharge_percent ?? ""} onChange={(e) => update("urgent_surcharge_percent", e.target.value)} className="h-11" placeholder="20" />
            </Field>
            <Field>
              <FieldLabel htmlFor="weekend">Weekend surcharge (%)</FieldLabel>
              <Input id="weekend" type="number" value={form.weekend_surcharge_percent ?? settings.weekend_surcharge_percent ?? ""} onChange={(e) => update("weekend_surcharge_percent", e.target.value)} className="h-11" placeholder="15" />
            </Field>
            <Field>
              <FieldLabel htmlFor="fleet">Fleet discount (%)</FieldLabel>
              <Input id="fleet" type="number" value={form.fleet_discount_percent ?? settings.fleet_discount_percent ?? ""} onChange={(e) => update("fleet_discount_percent", e.target.value)} className="h-11" placeholder="15" />
            </Field>
          </div>
        </FieldGroup>
      </Card>

      {/* Feature Flags */}
      <Card className="rounded-2xl border-border p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-soft border border-border grid place-items-center">
            <ToggleLeft className="size-5 text-gold" />
          </div>
          <div>
            <h3 className="font-medium">Feature Flags</h3>
            <p className="text-xs text-muted-foreground">Toggle features on/off without deploying</p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          {[
            { key: "feature_recurring_bookings", label: "Recurring bookings", desc: "Allow customers to schedule weekly/biweekly/monthly recurring bookings" },
            { key: "feature_blog", label: "Blog", desc: "Show the blog and all blog-related SEO pages" },
            { key: "feature_fleet_inquiry", label: "Fleet inquiry form", desc: "Allow public fleet contract submissions" },
            { key: "feature_waitlist", label: "Waitlist", desc: "Allow customers to join the waitlist for new areas" },
          ].map((f) => {
            const value = form[f.key] ?? settings[f.key] ?? "true";
            const enabled = value === "true";
            return (
              <div key={f.key} className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{f.label}</p>
                  <p className="text-xs text-muted-foreground">{f.desc}</p>
                </div>
                <Switch checked={enabled} onCheckedChange={() => toggleFeature(f.key, value)} aria-label={`Toggle ${f.label}`} />
              </div>
            );
          })}
        </div>
      </Card>

      {/* Maintenance Mode */}
      <Card className="rounded-2xl border-destructive/30 p-6 bg-destructive/5">
        <div className="flex items-center gap-3 mb-5">
          <div className="size-10 rounded-xl bg-destructive/10 border border-destructive/20 grid place-items-center">
            <AlertTriangle className="size-5 text-destructive" />
          </div>
          <div>
            <h3 className="font-medium">Maintenance Mode</h3>
            <p className="text-xs text-muted-foreground">Temporarily disable new bookings site-wide</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-destructive/20">
          <div>
            <p className="text-sm font-medium">Enable maintenance mode</p>
            <p className="text-xs text-muted-foreground">Shows a maintenance banner and disables the booking engine</p>
          </div>
          <Switch
            checked={(form.maintenance_mode ?? settings.maintenance_mode ?? "false") === "true"}
            onCheckedChange={() => toggleFeature("maintenance_mode", form.maintenance_mode ?? settings.maintenance_mode ?? "false")}
            aria-label="Toggle maintenance mode"
          />
        </div>
      </Card>

      {/* Save button */}
      <div className="flex justify-end">
        <Button onClick={save} disabled={saving} className="rounded-full bg-midnight text-white hover:bg-midnight-2 gap-2 h-12 px-7">
          {saving ? <><Spinner className="size-4" /> Saving…</> : <><Save className="size-4" /> Save settings</>}
        </Button>
      </div>
    </motion.div>
  );
}
