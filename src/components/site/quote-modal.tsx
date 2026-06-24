"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Calculator, X, Car, ChevronRight, Check, Clock, ArrowRight, Sparkles, Zap, ShieldCheck,
} from "lucide-react";
import { SERVICES, VEHICLES, ADDONS, AREAS, type VehicleType } from "@/lib/data";
import { calculateQuote, formatAED } from "@/lib/pricing";
import { useApp } from "@/lib/client/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/premium/magnetic";

/** A fast, frictionless instant-quote calculator. Distinct from the full booking flow. */
export function QuoteModal() {
  const { quoteOpen, setQuoteOpen, setBookingOpen } = useApp();
  const [vehicle, setVehicle] = useState<VehicleType>("SEDAN");
  const [service, setService] = useState("premium-wash");
  const [addons, setAddons] = useState<string[]>([]);
  const [area, setArea] = useState("dubai-marina");
  const [urgent, setUrgent] = useState(false);

  const quote = useMemo(
    () => calculateQuote({
      vehicleType: vehicle, serviceSlug: service, addonSlugs: addons,
      area, urgent, weekend: false, subscription: "none", fleetSize: 0,
    }),
    [vehicle, service, addons, area, urgent]
  );

  const toggleAddon = (slug: string) =>
    setAddons((a) => (a.includes(slug) ? a.filter((x) => x !== slug) : [...a, slug]));

  const close = () => setQuoteOpen(false);

  const goToBooking = () => {
    close();
    setTimeout(() => setBookingOpen(true), 200);
  };

  return (
    <Dialog open={quoteOpen} onOpenChange={(o) => { if (!o) close(); else setQuoteOpen(true); }}>
      <DialogContent aria-describedby={undefined} className="max-w-3xl w-[95vw] p-0 overflow-hidden gap-0 border-border rounded-[2rem]">
        <VisuallyHidden><DialogTitle>Get an instant quote</DialogTitle></VisuallyHidden>
        <div className="grid md:grid-cols-[1fr_300px] max-h-[92vh] overflow-y-auto md:overflow-hidden">
          {/* Main */}
          <div className="flex flex-col min-h-0 bg-background md:overflow-y-auto nice-scroll">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-background z-10">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-xl bg-gold/15 border border-gold/20 grid place-items-center">
                  <Calculator className="size-5 text-gold" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-medium leading-none">Instant Quote</h2>
                  <p className="text-xs text-muted-foreground mt-1">See your price in seconds — no signup</p>
                </div>
              </div>
              <button onClick={close} className="size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary">
                <X className="size-4" />
              </button>
            </div>

            <div className="px-6 py-6 space-y-5">
              {/* Vehicle */}
              <div>
                <Label n={1} label="Your vehicle" />
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3">
                  {VEHICLES.map((v) => (
                    <button
                      key={v.type}
                      onClick={() => setVehicle(v.type)}
                      className={cn(
                        "rounded-xl p-2.5 text-center border transition-all",
                        vehicle === v.type ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40"
                      )}
                    >
                      <p className="text-xs font-medium">{v.label}</p>
                      <p className="text-[10px] opacity-60 mt-0.5">×{v.multiplier}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Service */}
              <div>
                <Label n={2} label="Service" />
                <div className="grid sm:grid-cols-2 gap-2 mt-3">
                  {SERVICES.map((s) => (
                    <button
                      key={s.slug}
                      onClick={() => setService(s.slug)}
                      className={cn(
                        "rounded-xl p-3 text-left border transition-all flex items-center justify-between gap-2",
                        service === s.slug ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{s.name}</p>
                        <p className="text-[11px] text-muted-foreground">{s.durationMin}m</p>
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground shrink-0">
                        AED {Math.round(s.basePrice * (VEHICLES.find(v => v.type === vehicle)?.multiplier ?? 1))}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div>
                <Label n={3} label="Add-ons (optional)" />
                <div className="flex flex-wrap gap-2 mt-3">
                  {ADDONS.map((a) => {
                    const active = addons.includes(a.slug);
                    return (
                      <button
                        key={a.slug}
                        onClick={() => toggleAddon(a.slug)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center gap-1.5",
                          active ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40"
                        )}
                      >
                        {active && <Check className="size-3" />}
                        {a.name} <span className="opacity-60">+{a.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Area + urgent */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label n={4} label="Area" />
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="mt-3 w-full rounded-xl bg-soft border border-border px-3.5 py-2.5 text-sm focus:outline-none focus:border-midnight"
                  >
                    {AREAS.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <Label n={5} label="Urgency" />
                  <button
                    onClick={() => setUrgent((u) => !u)}
                    className={cn(
                      "mt-3 w-full rounded-xl p-3 border transition-all flex items-center justify-between",
                      urgent ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                    )}
                  >
                    <span className="flex items-center gap-2 text-sm">
                      <Zap className={cn("size-4", urgent ? "text-gold" : "text-muted-foreground")} />
                      Same-day (+20%)
                    </span>
                    <span className={cn("relative w-10 h-5 rounded-full transition-colors", urgent ? "bg-midnight" : "bg-secondary")}>
                      <span className={cn("absolute top-0.5 size-4 rounded-full bg-white shadow transition-all", urgent ? "translate-x-5 left-0.5" : "left-0.5")} />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Live price sidebar */}
          <div className="section-dark p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-6 flex flex-col md:overflow-y-auto nice-scroll">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="size-5 text-gold" />
              <h3 className="font-display font-medium text-white">Your price</h3>
            </div>

            <AnimatePresence mode="popLayout">
              <motion.div key={quote.grandTotal} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 mb-5">
                {quote.lines.map((l, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className={l.amount < 0 ? "text-success" : "text-white/50"}>{l.label}</span>
                    <span className={l.amount < 0 ? "text-success" : "text-white/80"}>
                      {l.amount < 0 ? "−" : ""}AED {Math.abs(l.amount)}
                    </span>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="space-y-1.5 py-4 border-y border-white/10 text-xs">
              <div className="flex justify-between">
                <span className="text-white/50">Subtotal</span>
                <span className="text-white/80">{formatAED(quote.basePrice + quote.addonsPrice + quote.surcharge - quote.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">VAT (5%)</span>
                <span className="text-white/80">{formatAED(quote.vat)}</span>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs text-white/50">Total to pay</p>
              <AnimatePresence mode="popLayout">
                <motion.p
                  key={quote.grandTotal}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="font-display text-4xl font-medium text-gold-gradient"
                >
                  {formatAED(quote.grandTotal)}
                </motion.p>
              </AnimatePresence>
              <p className="text-[11px] text-white/40 mt-1 flex items-center gap-1">
                <Clock className="size-3" /> ~{quote.durationMin} min service · incl. VAT
              </p>
            </div>

            <div className="mt-auto pt-6 space-y-2">
              <Magnetic strength={0.2}>
                <Button onClick={goToBooking} className="w-full rounded-full bg-gold-gradient text-midnight font-semibold h-12 hover:opacity-90 gap-2">
                  Book this now <ArrowRight className="size-4" />
                </Button>
              </Magnetic>
              <div className="space-y-1.5 text-[11px] text-white/40">
                <p className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-gold" /> Free cancel up to 4h before</p>
                <p className="flex items-center gap-1.5"><Check className="size-3.5 text-gold" /> No payment needed to get quote</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Label({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="size-6 rounded-full bg-soft border border-border grid place-items-center text-[11px] font-semibold text-muted-foreground">{n}</span>
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
