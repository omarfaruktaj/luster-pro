"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Car, Plus, Minus, Calculator, Zap, CalendarDays, Tag, Check } from "lucide-react";
import { SERVICES, VEHICLES, ADDONS, type VehicleType } from "@/lib/data";
import { calculateQuote, formatAED } from "@/lib/pricing";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "./services";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/premium/reveal";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/client/store";

export function PricingDemo() {
  const { openBookingWith } = useApp();
  const [vehicle, setVehicle] = useState<VehicleType>("SEDAN");
  const [service, setService] = useState("premium-wash");
  const [addons, setAddons] = useState<string[]>(["wax"]);
  const [urgent, setUrgent] = useState(false);
  const [weekend, setWeekend] = useState(false);
  const [subscription, setSubscription] = useState<"none" | "silver" | "gold" | "platinum">("none");

  const quote = useMemo(
    () => calculateQuote({ vehicleType: vehicle, serviceSlug: service, addonSlugs: addons, area: "", urgent, weekend, subscription, fleetSize: 0 }),
    [vehicle, service, addons, urgent, weekend, subscription]
  );

  const toggleAddon = (slug: string) =>
    setAddons((a) => (a.includes(slug) ? a.filter((x) => x !== slug) : [...a, slug]));

  return (
    <section id="pricing" className="relative py-28 lg:py-40 bg-soft">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Smart Pricing Engine"
          title="Transparent pricing that adapts to you"
          subtitle="Our engine calculates your exact price from vehicle, service, add-ons, urgency and membership. What you see is what you pay — including 5% VAT."
        />

        <div className="mt-16 grid lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          {/* Configurator */}
          <div className="lg:col-span-3 space-y-4">
            <Reveal>
              <Card className="rounded-3xl border-border p-6">
                <StepLabel n={1} icon={Car} label="Select your vehicle" />
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-5">
                  {VEHICLES.map((v) => (
                    <button
                      key={v.type}
                      onClick={() => setVehicle(v.type)}
                      className={cn(
                        "rounded-2xl p-3 text-center border transition-all",
                        vehicle === v.type
                          ? "bg-midnight text-white border-midnight shadow-premium"
                          : "border-border hover:border-midnight/40 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <p className="text-sm font-medium">{v.label}</p>
                      <p className="text-[10px] opacity-60 mt-0.5">×{v.multiplier}</p>
                    </button>
                  ))}
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.05}>
              <Card className="rounded-3xl border-border p-6">
                <StepLabel n={2} icon={Tag} label="Choose a service" />
                <div className="grid sm:grid-cols-2 gap-2 mt-5">
                  {SERVICES.map((s) => (
                    <button
                      key={s.slug}
                      onClick={() => setService(s.slug)}
                      className={cn(
                        "rounded-2xl p-3.5 text-left border transition-all flex items-center justify-between",
                        service === s.slug ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                      )}
                    >
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-[11px] text-muted-foreground">AED {s.basePrice} · {s.durationMin}m</p>
                      </div>
                      {service === s.slug && <span className="size-2 rounded-full bg-gold" />}
                    </button>
                  ))}
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.1}>
              <Card className="rounded-3xl border-border p-6">
                <StepLabel n={3} icon={Plus} label="Add-ons" />
                <div className="grid sm:grid-cols-2 gap-2 mt-5">
                  {ADDONS.map((a) => {
                    const active = addons.includes(a.slug);
                    return (
                      <button
                        key={a.slug}
                        onClick={() => toggleAddon(a.slug)}
                        className={cn(
                          "rounded-2xl p-3.5 text-left border transition-all flex items-center justify-between",
                          active ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                        )}
                      >
                        <span className="text-sm font-medium">{a.name}</span>
                        <span className={cn("flex items-center gap-1.5 text-xs", active ? "text-gold" : "text-muted-foreground")}>
                          {active ? <Minus className="size-3" /> : <Plus className="size-3" />}
                          +AED {a.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Card>
            </Reveal>

            <Reveal delay={0.15}>
              <Card className="rounded-3xl border-border p-6">
                <StepLabel n={4} icon={Zap} label="Options" />
                <div className="space-y-3 mt-5">
                  <ToggleRow label="Urgent / same-day" desc="+20% priority fee" active={urgent} onClick={() => setUrgent((v) => !v)} />
                  <ToggleRow label="Weekend service" desc="+15% Fri & Sat" active={weekend} onClick={() => setWeekend((v) => !v)} />
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground mb-2">Member discount</p>
                    <div className="grid grid-cols-4 gap-2">
                      {(["none", "silver", "gold", "platinum"] as const).map((p) => (
                        <button
                          key={p}
                          onClick={() => setSubscription(p)}
                          className={cn(
                            "rounded-full py-2 text-xs font-medium border transition-all capitalize",
                            subscription === p ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40"
                          )}
                        >
                          {p === "none" ? "None" : p}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            </Reveal>
          </div>

          {/* Live quote — sticky */}
          <div className="lg:col-span-2 lg:sticky lg:top-24 h-fit">
            <Reveal delay={0.1}>
              <Card className="rounded-3xl bg-midnight text-white border-0 p-7 shadow-lift overflow-hidden relative">
                <div className="absolute -top-20 -right-20 size-56 rounded-full bg-gold/10 blur-3xl" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-5">
                    <Calculator className="size-5 text-gold" />
                    <h3 className="font-display text-xl font-medium">Live Quote</h3>
                  </div>

                  <div className="space-y-2.5 mb-5">
                    <AnimatePresence mode="popLayout">
                      {quote.lines.map((line, idx) => (
                        <motion.div
                          key={line.label + idx}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className={cn("flex items-center gap-1.5 text-white/70", line.amount < 0 && "text-success")}>
                            {line.amount < 0 && <span>−</span>}{line.label}
                          </span>
                          <span className={cn("font-medium tabular-nums", line.amount < 0 ? "text-success" : "text-white")}>
                            {line.amount < 0 ? "−" : ""}AED {Math.abs(line.amount)}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  <div className="space-y-1.5 py-4 border-y border-white/10 text-sm">
                    <Row label="Subtotal" value={formatAED(quote.basePrice + quote.addonsPrice + quote.surcharge - quote.discount)} />
                    <Row label="VAT (5%)" value={formatAED(quote.vat)} muted />
                  </div>

                  <div className="flex items-end justify-between mt-5">
                    <div>
                      <p className="text-xs text-white/50">Total to pay</p>
                      <p className="font-display text-4xl font-medium text-gold-gradient">{formatAED(quote.grandTotal)}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-white/50">
                      <CalendarDays className="size-3.5 text-gold" /> ~{quote.durationMin}m
                    </div>
                  </div>

                  <Button
                    onClick={() => openBookingWith({ vehicle, service, addons, urgent })}
                    className="w-full mt-6 rounded-full bg-gold-gradient text-midnight font-semibold h-12 hover:opacity-90 gap-2"
                  >
                    Book This Service
                  </Button>
                  <p className="text-[11px] text-white/40 text-center mt-3">
                    Free cancellation up to 4h before · Pay online or cash
                  </p>
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepLabel({ n, icon: Icon, label }: { n: number; icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="size-8 rounded-full bg-midnight text-white grid place-items-center text-sm font-semibold">{n}</span>
      <Icon className="size-4 text-gold" />
      <h3 className="font-medium">{label}</h3>
    </div>
  );
}

function ToggleRow({ label, desc, active, onClick }: { label: string; desc: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between rounded-2xl p-3.5 border border-border hover:border-midnight/40 transition-colors"
    >
      <div className="text-left">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-[11px] text-muted-foreground">{desc}</p>
      </div>
      <span className={cn("relative w-11 h-6 rounded-full transition-colors", active ? "bg-midnight" : "bg-secondary")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", active ? "translate-x-5 left-0.5" : "left-0.5")} />
      </span>
    </button>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-white/50" : "text-white/70"}>{label}</span>
      <span className={cn("font-medium tabular-nums", muted ? "text-white/50" : "text-white")}>{value}</span>
    </div>
  );
}
