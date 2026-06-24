"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2, ArrowRight, FileText, BarChart3, Users, MapPin, Loader2 } from "lucide-react";
import { FLEET_FEATURES, CORPORATE_CLIENTS } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogTitle, DialogHeader, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { SectionHeader } from "./services";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";
import { toast } from "sonner";

const ICONS: Record<string, React.ElementType> = {
  "layout-dashboard": Building2, "calendar-clock": Building2, "file-text": FileText,
  cars: Building2, receipt: FileText, "bar-chart-3": BarChart3, "user-check": Users, "map-pin": MapPin,
};

export function Fleet() {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    companyName: "", contactName: "", contactPhone: "", contactEmail: "", vehicleCount: "5", serviceFrequency: "WEEKLY",
  });

  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/fleet?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, vehicleCount: Number(form.vehicleCount) }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok) throw new Error(d?.error || "Failed");
      toast.success("Fleet inquiry submitted! Our team will contact you within 24 hours.");
      setInquiryOpen(false);
      setForm({ companyName: "", contactName: "", contactPhone: "", contactEmail: "", vehicleCount: "5", serviceFrequency: "WEEKLY" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit inquiry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="fleet" className="relative py-28 lg:py-40 section-dark overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-25" />
      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <SectionHeader
              dark
              center={false}
              eyebrow="Fleet Solutions"
              title="Fleet management, fully handled"
              subtitle="Logistics, delivery, rental and corporate fleets trust Lustre to keep every vehicle spotless, tracked and compliant — one invoice, one account manager."
            />

            <Reveal delay={0.15}>
              <div className="mt-8 relative rounded-[2rem] overflow-hidden aspect-[4/3]">
                <Image
                  src="/images/fleet.jpg"
                  alt="Fleet of vehicles being washed"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2">
                  <Stat label="Fleet vehicles" value="1,800+" />
                  <Stat label="Avg. savings" value="30%" />
                  <Stat label="On-time rate" value="99.2%" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Magnetic strength={0.25}>
                  <Button
                    onClick={() => setInquiryOpen(true)}
                    className="bg-gold-gradient text-midnight font-semibold hover:opacity-90 h-12 rounded-full gap-2"
                  >
                    Get Fleet Quote <ArrowRight className="size-4" />
                  </Button>
                </Magnetic>
                <Button variant="outline" className="h-12 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur">
                  Download Brochure
                </Button>
              </div>
            </Reveal>
          </div>

          {/* Right */}
          <div className="lg:col-span-7">
            <Stagger className="grid sm:grid-cols-2 gap-4" gap={0.06}>
              {FLEET_FEATURES.map((f) => {
                const Icon = ICONS[f.icon] ?? Building2;
                return (
                  <StaggerItem key={f.title}>
                    <Card className="glass rounded-3xl p-5 border-white/10 lift h-full">
                      <div className="size-10 rounded-xl bg-gold/15 border border-gold/20 grid place-items-center mb-4">
                        <Icon className="size-5 text-gold" />
                      </div>
                      <h3 className="font-medium text-white">{f.title}</h3>
                      <p className="text-sm text-white/55 mt-1.5 leading-relaxed">{f.desc}</p>
                    </Card>
                  </StaggerItem>
                );
              })}
            </Stagger>

            <Reveal delay={0.2} className="mt-8">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/40 mb-4">Trusted by leading fleets</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CORPORATE_CLIENTS.map((c) => (
                  <div key={c.name} className="glass rounded-2xl px-4 py-3 flex items-center gap-3 border-white/10">
                    <div className="size-8 rounded-lg bg-gold/15 grid place-items-center shrink-0">
                      <Building2 className="size-4 text-gold" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{c.name}</p>
                      <p className="text-[10px] text-white/40 truncate">{c.industry}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Fleet inquiry dialog */}
      <Dialog open={inquiryOpen} onOpenChange={(o) => !submitting && setInquiryOpen(o)}>
        <DialogContent aria-describedby={undefined} className="max-w-md w-[95vw] rounded-2xl border-border">
          <DialogHeader>
            <DialogTitle>Get a fleet quote</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitInquiry} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fleet-company">Company name</Label>
              <Input id="fleet-company" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required placeholder="Acme Logistics" className="h-11" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="fleet-name">Contact name</Label>
                <Input id="fleet-name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} required placeholder="John Smith" className="h-11" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="fleet-phone">Phone</Label>
                <Input id="fleet-phone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} required placeholder="+971 50 123 4567" className="h-11" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fleet-email">Email (optional)</Label>
              <Input id="fleet-email" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="john@acme.com" className="h-11" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="fleet-count">Vehicle count</Label>
                <Input id="fleet-count" type="number" min={1} max={10000} value={form.vehicleCount} onChange={(e) => setForm({ ...form, vehicleCount: e.target.value })} required className="h-11" />
              </div>
              <div className="flex flex-col gap-2">
                <Label>Frequency</Label>
                <Select value={form.serviceFrequency} onValueChange={(v) => setForm({ ...form, serviceFrequency: v })}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="WEEKLY">Weekly</SelectItem>
                    <SelectItem value="BIWEEKLY">Bi-weekly</SelectItem>
                    <SelectItem value="MONTHLY">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setInquiryOpen(false)} disabled={submitting}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="rounded-full bg-midnight text-white gap-2">
                {submitting ? <><Loader2 className="size-4 animate-spin" /> Submitting…</> : <>Submit inquiry <ArrowRight className="size-4" /></>}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-xl p-3 text-center border-white/10">
      <p className="font-display text-lg font-medium text-gold">{value}</p>
      <p className="text-[10px] text-white/50">{label}</p>
    </div>
  );
}
