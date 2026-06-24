"use client";

import { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Car, Plus, MapPin, CalendarClock, CreditCard, CheckCircle2,
  ChevronLeft, ChevronRight, X, Clock, Zap, Sparkles, ShieldCheck, MessageCircle, Check,
  Calendar, Tag, MapPinned, Wallet,
} from "lucide-react";
import { SERVICES, VEHICLES, ADDONS, AREAS, type VehicleType } from "@/lib/data";
import { calculateQuote, formatAED } from "@/lib/pricing";
import { useApp } from "@/lib/client/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { CONTACT } from "@/config/site";

const STEPS = ["Vehicle", "Service", "Add-ons", "Location", "Schedule", "Details", "Confirm"] as const;

export function BookingEngine() {
  const { bookingOpen, setBookingOpen, bookingPrefill } = useApp();
  const [step, setStep] = useState(0);
  const [vehicle, setVehicle] = useState<VehicleType>("SEDAN");
  const [service, setService] = useState("premium-wash");
  const [addons, setAddons] = useState<string[]>([]);
  const [area, setArea] = useState("dubai-marina");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [payment, setPayment] = useState("CARD");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [recurring, setRecurring] = useState("none"); // none | weekly | biweekly | monthly

  // Apply prefill data when the booking modal opens (from pricing engine / services section)
  useEffect(() => {
    if (bookingOpen && bookingPrefill) {
      let targetStep = 0;
      if (bookingPrefill.vehicle) {
        setVehicle(bookingPrefill.vehicle as VehicleType);
        targetStep = 1;
      }
      if (bookingPrefill.service) {
        setService(bookingPrefill.service);
        targetStep = 2; // skip to add-ons
      }
      if (bookingPrefill.addons) setAddons(bookingPrefill.addons);
      if (bookingPrefill.urgent !== undefined) setUrgent(bookingPrefill.urgent);
      if (bookingPrefill.area) {
        setArea(bookingPrefill.area);
        // If only area is passed (no service), skip to location step
        if (!bookingPrefill.service) targetStep = 3;
      }
      if (targetStep > 0) setStep(targetStep);
    }
  }, [bookingOpen, bookingPrefill]);
  const [done, setDone] = useState(false);
  const [bookingReference, setBookingReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState<{ code: string; label: string; discountAmount: number } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  // Track touched fields for validation state display
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const quote = useMemo(
    () => calculateQuote({
      vehicleType: vehicle, serviceSlug: service, addonSlugs: addons,
      area, urgent, weekend: false, subscription: "none", fleetSize: 0,
    }),
    [vehicle, service, addons, area, urgent]
  );

  const reset = () => {
    setStep(0); setVehicle("SEDAN"); setService("premium-wash"); setAddons([]);
    setArea("dubai-marina"); setAddress(""); setDate(""); setTime(""); setPayment("CARD");
    setName(""); setPhone(""); setEmail(""); setUrgent(false); setInstructions(""); setRecurring("none"); setDone(false);
    setPromoCode(""); setPromoApplied(null); setTouched({});
  };
  const close = () => {
    setBookingOpen(false);
    // Clear prefill so it doesn't re-apply on next manual open
    useApp.setState({ bookingPrefill: null });
    setTimeout(reset, 300);
  };
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const goToStep = (s: number) => { if (!done) setStep(Math.max(0, Math.min(s, STEPS.length - 1))); };
  const toggleAddon = (slug: string) =>
    setAddons((a) => (a.includes(slug) ? a.filter((x) => x !== slug) : [...a, slug]));

  const applyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promo?XTransformPort=3000", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, total: quote.grandTotal }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || "Invalid promo code"); setPromoApplied(null); }
      else { setPromoApplied({ code: data.code, label: data.label, discountAmount: data.discountAmount }); toast.success(`Promo applied: ${data.label}`); }
    } catch { toast.error("Failed to apply promo code"); }
    finally { setPromoLoading(false); }
  };

  const finalTotal = promoApplied ? Math.max(0, quote.grandTotal - promoApplied.discountAmount) : quote.grandTotal;

  // Validation with explicit error messages
  const errors = useMemo(() => ({
    address: step >= 3 && address.trim().length <= 3 ? "Please enter your full address" : null,
    date: step >= 4 && !date ? "Select a date" : null,
    time: step >= 4 && !time ? "Select a time slot" : null,
    name: step >= 5 && !name.trim() ? "Enter your name" : null,
    phone: step >= 5 && phone.trim().length < 6 ? "Enter a valid phone number" : null,
  }), [step, address, date, time, name, phone]);

  const canProceed = useMemo(() => {
    if (step === 3) return address.trim().length > 3;
    if (step === 4) return date && time;
    if (step === 5) return name.trim() && phone.trim().length >= 6;
    return true;
  }, [step, address, date, time, name, phone]);

  const markTouched = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

  // Summary chips for the header
  const vehicleLabel = VEHICLES.find((v) => v.type === vehicle)?.label;
  const serviceLabel = SERVICES.find((s) => s.slug === service)?.name;
  const areaLabel = AREAS.find((a) => a.slug === area)?.name;

  // Keyboard navigation: left/right arrows
  useEffect(() => {
    if (!bookingOpen || done) return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === "ArrowRight" && canProceed) next();
      else if (e.key === "ArrowLeft" && step > 0) back();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [bookingOpen, done, step, canProceed]);

  const confirm = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/bookings?XTransformPort=3000", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleType: vehicle,
          serviceSlug: service,
          addons,
          area,
          address,
          scheduledAt: date && time ? new Date(`${date}T${time}`).toISOString() : new Date().toISOString(),
          paymentMethod: payment,
          name,
          phone,
          email,
          urgent,
          instructions,
          recurring,
          promoCode: promoApplied?.code,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error((err as { error?: string }).error || "Booking failed — please try again.");
        return;
      }
      const data = await res.json();
      setBookingReference(data.reference || "LST-CONFIRMED");

      // For online payment methods the server returns a Stripe PaymentIntent
      // client secret. Confirm the payment client-side via Stripe.js.
      // In dev/mock mode (no publishable key), the server auto-confirms.
      if (data.requiresPayment && data.clientSecret) {
        const { getStripe, isStripeClientEnabled } = await import("@/lib/client/stripe");
        if (isStripeClientEnabled()) {
          const stripe = await getStripe();
          if (stripe && data.clientSecret) {
            // Confirm the payment intent with the client secret.
            // For PaymentIntents created with automatic_payment_methods,
            // the client secret is all that's needed for confirmation.
            const { error: piError } = await stripe.confirmCardPayment(data.clientSecret);
            if (piError) {
              toast.error(`Payment failed: ${piError.message}`);
              return;
            }
            toast.success("Payment confirmed! Booking complete.");
          } else {
            toast.success("Booking held! Complete payment to confirm.");
          }
        } else {
          // Dev/mock mode — server auto-confirms, webhook marks PAID.
          toast.success("Booking confirmed! Check your WhatsApp & email.");
        }
      } else {
        toast.success("Booking confirmed! Check your WhatsApp & email.");
      }

      // Conversion tracking — fire analytics events for the booking funnel.
      try {
        const { pushEvent } = await import("@/lib/client/consent");
        pushEvent("booking_completed", {
          reference: data.reference,
          service: service,
          vehicle_type: vehicle,
          total: finalTotal,
          payment_method: payment,
        });
        pushEvent("purchase", {
          transaction_id: data.reference,
          value: finalTotal,
          currency: "AED",
          items: [{ item_name: service, price: finalTotal, quantity: 1 }],
        });
      } catch { /* analytics non-blocking */ }

      setDone(true);
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={bookingOpen} onOpenChange={(o) => { if (!o) close(); else setBookingOpen(true); }}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className="max-w-[95vw] sm:max-w-5xl w-full p-0 overflow-hidden gap-0 max-h-[95dvh] border-border rounded-[2rem]"
      >
        <VisuallyHidden><DialogTitle>Book a car wash service</DialogTitle></VisuallyHidden>
        <div className="grid md:grid-cols-[1fr_330px] w-full min-w-0 h-[95dvh] max-h-[95dvh]">
          {/* Main */}
          <div className="flex flex-col min-w-0 min-h-0 bg-background">
            {/* Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="size-9 rounded-xl bg-midnight grid place-items-center shrink-0">
                  <Car className="size-5 text-gold" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-medium leading-none truncate">Book your service</h2>
                  <p className="text-xs text-muted-foreground mt-1">Step {step + 1} of {STEPS.length} · {STEPS[step]}</p>
                </div>
              </div>
              <button onClick={close} className="size-10 rounded-full bg-soft grid place-items-center hover:bg-secondary transition-colors shrink-0" aria-label="Close booking dialog">
                <X className="size-4" />
              </button>
            </div>

            {/* Clickable step overview — horizontally scrollable on mobile */}
            {!done && (
              <div className="px-4 sm:px-6 py-3 border-b border-border bg-soft/50 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1 min-w-max">
                  {STEPS.map((label, i) => (
                    <button
                      key={label}
                      onClick={() => i <= step && goToStep(i)}
                      disabled={i > step}
                      className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap min-h-[32px]",
                        i === step ? "bg-midnight text-white" :
                        i < step ? "text-gold hover:bg-gold/10 cursor-pointer" :
                        "text-muted-foreground/40 cursor-not-allowed"
                      )}
                    >
                      <span className={cn(
                        "size-4 rounded-full grid place-items-center text-[9px] font-bold shrink-0",
                        i <= step ? "bg-gold text-midnight" : "bg-border"
                      )}>
                        {i < step ? <Check className="size-2.5" /> : i + 1}
                      </span>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Summary chips (selections so far) */}
            {!done && step > 0 && (
              <div className="px-4 sm:px-6 py-2.5 border-b border-border flex items-center gap-2 flex-wrap bg-background">
                {step > 0 && vehicleLabel && (
                  <SummaryChip icon={Car} label={vehicleLabel} onClick={() => goToStep(0)} />
                )}
                {step > 1 && serviceLabel && (
                  <SummaryChip icon={Tag} label={serviceLabel} onClick={() => goToStep(1)} />
                )}
                {step > 2 && addons.length > 0 && (
                  <SummaryChip icon={Plus} label={`${addons.length} add-on${addons.length > 1 ? "s" : ""}`} onClick={() => goToStep(2)} />
                )}
                {step > 3 && areaLabel && (
                  <SummaryChip icon={MapPinned} label={areaLabel} onClick={() => goToStep(3)} />
                )}
                {step > 4 && date && time && (
                  <SummaryChip icon={Calendar} label={`${date} · ${time}`} onClick={() => goToStep(4)} />
                )}
                {step > 5 && (
                  <SummaryChip icon={Wallet} label={payment} onClick={() => goToStep(5)} />
                )}
              </div>
            )}

            {/* Progress bar */}
            <div className="h-1 bg-soft">
              <motion.div
                className="h-full bg-gold-gradient"
                animate={{ width: `${((done ? STEPS.length : step + 1) / STEPS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto nice-scroll px-4 sm:px-6 py-6">
              <AnimatePresence mode="wait">
                {done ? (
                  <motion.div
                    key="done"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="h-full grid place-items-center text-center py-8"
                  >
                    <div className="max-w-md w-full">
                      {/* animated success */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.1, stiffness: 200 }}
                        className="relative size-20 rounded-full bg-success/10 border-2 border-success grid place-items-center mx-auto mb-6"
                      >
                        <CheckCircle2 className="size-10 text-success" />
                        {/* confetti dots */}
                        {[...Array(6)].map((_, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 1, scale: 0 }}
                            animate={{ opacity: 0, scale: 1, x: Math.cos((i / 6) * Math.PI * 2) * 50, y: Math.sin((i / 6) * Math.PI * 2) * 50 }}
                            transition={{ duration: 0.8, delay: 0.3 + i * 0.05 }}
                            className="absolute size-2 rounded-full bg-gold"
                          />
                        ))}
                      </motion.div>
                      <h3 className="font-display text-2xl sm:text-3xl font-medium mb-1">Booking confirmed!</h3>
                      <p className="text-muted-foreground text-sm">Your reference</p>
                      <p className="font-mono text-xl sm:text-2xl font-bold text-gold mb-6 break-all">
                        #{bookingReference}
                      </p>

                      {/* summary card */}
                      <div className="bg-soft border border-border rounded-2xl p-5 text-left flex flex-col gap-2.5 text-sm mb-6">
                        <Row k="Service" v={SERVICES.find(s => s.slug === service)?.name ?? ""} />
                        <Row k="Vehicle" v={VEHICLES.find(v => v.type === vehicle)?.label ?? ""} />
                        <Row k="Location" v={`${AREAS.find(a => a.slug === area)?.name ?? ""} · ${address || "—"}`} />
                        <Row k="When" v={date && time ? `${date} · ${time}` : "ASAP"} />
                        <div className="pt-2 border-t border-border flex justify-between">
                          <span className="font-medium">Total paid</span>
                          <span className="font-display text-lg font-medium text-gold">{formatAED(quote.grandTotal)}</span>
                        </div>
                      </div>

                      {/* what happens next */}
                      <div className="bg-midnight text-white rounded-2xl p-5 text-left mb-6 relative overflow-hidden">
                        <div className="absolute -top-12 -right-12 size-32 rounded-full bg-gold/10 blur-3xl" />
                        <div className="relative">
                          <p className="text-sm font-medium mb-4 flex items-center gap-2"><Sparkles className="size-4 text-gold" /> What happens next</p>
                          <div className="flex flex-col gap-3">
                            {[
                              { icon: MessageCircle, text: "Confirmation sent via email, SMS & WhatsApp", time: "Instant" },
                              { icon: Clock, text: "Reminder 24h and 2h before your appointment", time: "Before service" },
                              { icon: Car, text: "Our crew arrives at your doorstep, fully equipped", time: "On the day" },
                              { icon: CheckCircle2, text: "Showroom-grade finish — pay & earn loyalty points", time: "After service" },
                            ].map((item, i) => (
                              <div key={i} className="flex items-center gap-3">
                                <div className="size-8 rounded-lg bg-white/10 grid place-items-center shrink-0"><item.icon className="size-4 text-gold" /></div>
                                <p className="text-sm text-white/70 flex-1">{item.text}</p>
                                <span className="text-[10px] text-white/40 shrink-0">{item.time}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Button onClick={close} className="rounded-full bg-midnight text-white hover:bg-midnight-2">Done</Button>
                        <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener" className="sm:contents">
                          <Button variant="outline" className="rounded-full border-success/40 text-success gap-2 w-full sm:w-auto">
                            <MessageCircle className="size-4" /> Track on WhatsApp
                          </Button>
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.25 }}
                  >
                    {step === 0 && (
                      <Step title="What are we washing today?" desc="Select your vehicle type — pricing adjusts automatically.">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {VEHICLES.map((v) => (
                            <button
                              key={v.type}
                              onClick={() => setVehicle(v.type)}
                              aria-pressed={vehicle === v.type}
                              className={cn(
                                "rounded-2xl p-4 text-left border transition-all min-h-[100px] min-w-0",
                                vehicle === v.type ? "bg-midnight/[0.03] border-midnight shadow-premium" : "border-border hover:border-midnight/40"
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <Car className={cn("size-5", vehicle === v.type ? "text-gold" : "text-muted-foreground")} />
                                <span className="text-[10px] text-muted-foreground">×{v.multiplier}</span>
                              </div>
                              <p className="font-medium mt-3">{v.label}</p>
                              <p className="text-[11px] text-muted-foreground mt-0.5">{v.examples}</p>
                            </button>
                          ))}
                        </div>
                      </Step>
                    )}

                    {step === 1 && (
                      <Step title="Pick your service" desc="All services use premium eco-friendly products.">
                        <FieldGroup className="gap-2.5">
                          {SERVICES.map((s) => (
                            <button
                              key={s.slug}
                              onClick={() => setService(s.slug)}
                              aria-pressed={service === s.slug}
                              className={cn(
                                "w-full rounded-2xl p-4 text-left border transition-all flex items-center gap-4",
                                service === s.slug ? "bg-midnight/[0.03] border-midnight shadow-premium" : "border-border hover:border-midnight/40"
                              )}
                            >
                              <div className="size-11 rounded-xl bg-soft border border-border grid place-items-center shrink-0">
                                <Sparkles className={cn("size-5", service === s.slug && "text-gold")} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <p className="font-medium">{s.name}</p>
                                  {s.popular && <span className="px-1.5 py-0.5 rounded bg-gold/15 text-gold text-[9px] font-bold uppercase">Popular</span>}
                                </div>
                                <p className="text-xs text-muted-foreground truncate">{s.tagline} · {s.durationMin}m</p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="font-display font-medium">AED {Math.round(s.basePrice * (VEHICLES.find(v => v.type === vehicle)?.multiplier ?? 1))}</p>
                                <p className="text-[10px] text-muted-foreground">for your {VEHICLES.find(v => v.type === vehicle)?.label}</p>
                              </div>
                            </button>
                          ))}
                        </FieldGroup>
                      </Step>
                    )}

                    {step === 2 && (
                      <Step title="Add some extras" desc="Optional add-ons — skip if you just want the basics.">
                        <div className="grid sm:grid-cols-2 gap-2.5">
                          {ADDONS.map((a) => {
                            const active = addons.includes(a.slug);
                            const price = Math.round(a.price * (VEHICLES.find(v => v.type === vehicle)?.multiplier ?? 1));
                            return (
                              <button
                                key={a.slug}
                                onClick={() => toggleAddon(a.slug)}
                                aria-pressed={active}
                                className={cn(
                                  "rounded-2xl p-4 text-left border transition-all flex items-center justify-between gap-3 min-h-[64px] min-w-0",
                                  active ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                                )}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={cn("size-8 rounded-lg grid place-items-center shrink-0 transition-colors", active ? "bg-midnight text-white" : "bg-soft")}>
                                    {active ? <Check className="size-4" /> : <Plus className="size-4" />}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium truncate">{a.name}</p>
                                    <p className="text-[11px] text-muted-foreground">+AED {price}</p>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </Step>
                    )}

                    {step === 3 && (
                      <Step title="Where should we come?" desc="Pick your area and exact address. We'll auto-detect on mobile.">
                        <FieldGroup className="gap-4">
                          <Field>
                            <FieldLabel className="mb-2 block">Area</FieldLabel>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {AREAS.map((a) => (
                                <button
                                  key={a.slug}
                                  onClick={() => setArea(a.slug)}
                                  aria-pressed={area === a.slug}
                                  className={cn(
                                    "rounded-xl p-2.5 text-left border transition-all text-xs sm:text-sm min-h-[44px] flex items-center gap-1.5 min-w-0",
                                    area === a.slug ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                                  )}
                                >
                                  <span className="shrink-0">{a.emoji}</span>
                                  <span className="truncate">{a.name}</span>
                                </button>
                              ))}
                            </div>
                          </Field>
                          <Field data-invalid={touched.address && !!errors.address}>
                            <FieldLabel htmlFor="addr">Full address / building & apt</FieldLabel>
                            <Input
                              id="addr"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              onBlur={() => markTouched("address")}
                              placeholder="e.g. Marina Gate 2, Tower B, Apt 1405"
                              className="bg-soft border-border h-11"
                              aria-invalid={touched.address && !!errors.address}
                            />
                            {touched.address && errors.address && (
                              <p className="text-xs text-destructive">{errors.address}</p>
                            )}
                          </Field>
                          <div className="bg-soft border border-border rounded-2xl p-4 flex items-center gap-3">
                            <MapPin className="size-5 text-gold shrink-0" />
                            <div className="text-sm min-w-0">
                              <p className="font-medium">Auto-detect location</p>
                              <p className="text-xs text-muted-foreground">Tap to use your current GPS pin (mobile)</p>
                            </div>
                            <Button
                              size="sm"
                              variant="outline"
                              className="ml-auto rounded-full border-midnight hover:bg-midnight hover:text-white shrink-0"
                              onClick={() => {
                                if (!navigator.geolocation) {
                                  toast.error("Geolocation isn't available on this device.");
                                  return;
                                }
                                navigator.geolocation.getCurrentPosition(
                                  (pos) => {
                                    setAddress(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
                                    toast.success("Location detected. Add any building/apartment details above.");
                                  },
                                  () => toast.error("Couldn't get your location. Please enter the address manually."),
                                  { enableHighAccuracy: true, timeout: 8000 }
                                );
                              }}
                            >
                              Detect
                            </Button>
                          </div>
                          <div className="flex items-center justify-between gap-3 rounded-2xl p-4 border border-border bg-card">
                            <div className="flex items-center gap-3 min-w-0">
                              <Zap className="size-5 text-gold shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-medium">Urgent / same-day (+20%)</p>
                                <p className="text-xs text-muted-foreground">Crew dispatched within ~1 hour</p>
                              </div>
                            </div>
                            <Switch
                              checked={urgent}
                              onCheckedChange={setUrgent}
                              aria-label="Toggle urgent same-day service"
                            />
                          </div>
                          <Field>
                            <FieldLabel htmlFor="instructions">Special instructions for the crew (optional)</FieldLabel>
                            <Textarea
                              id="instructions"
                              value={instructions}
                              onChange={(e) => setInstructions(e.target.value)}
                              placeholder="e.g. Car is in basement P2 slot 15. Use visitor parking. Call on arrival."
                              className="bg-soft border-border min-h-[80px] resize-none"
                              maxLength={500}
                            />
                            <p className="text-xs text-muted-foreground">{instructions.length}/500 characters</p>
                          </Field>
                        </FieldGroup>
                      </Step>
                    )}

                    {step === 4 && (
                      <Step title="When works for you?" desc="Pick a date and time. Availability is confirmed at booking.">
                        <FieldGroup className="gap-4">
                          <Field data-invalid={touched.date && !!errors.date}>
                            <FieldLabel htmlFor="date">Date</FieldLabel>
                            <Input
                              id="date"
                              type="date"
                              value={date}
                              onChange={(e) => setDate(e.target.value)}
                              onBlur={() => markTouched("date")}
                              className="bg-soft border-border h-11"
                              aria-invalid={touched.date && !!errors.date}
                            />
                            {touched.date && errors.date && (
                              <p className="text-xs text-destructive">{errors.date}</p>
                            )}
                          </Field>
                          <Field data-invalid={touched.time && !!errors.time}>
                            <FieldLabel className="mb-2 block">Time slot</FieldLabel>
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                              {["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "21:30"].map((t) => {
                                const taken = false;
                                return (
                                  <button
                                    key={t}
                                    disabled={taken}
                                    onClick={() => { setTime(t); markTouched("time"); }}
                                    aria-pressed={time === t}
                                    className={cn(
                                      "rounded-xl py-2.5 text-sm border transition-all min-h-[44px] min-w-0",
                                      taken
                                        ? "border-border text-muted-foreground/40 line-through cursor-not-allowed"
                                        : time === t
                                        ? "bg-midnight text-white border-midnight font-medium"
                                        : "border-border hover:border-midnight/40"
                                    )}
                                  >
                                    {t}
                                  </button>
                                );
                              })}
                            </div>
                            {touched.time && errors.time && (
                              <p className="text-xs text-destructive">{errors.time}</p>
                            )}
                          </Field>
                          <div className="bg-soft border border-border rounded-2xl p-4 flex items-center gap-3 text-sm">
                            <Clock className="size-5 text-gold shrink-0" />
                            <p className="text-muted-foreground">
                              Estimated service duration: <span className="text-foreground font-medium">~{quote.durationMin} min</span>
                            </p>
                          </div>
                          {/* Recurring booking option */}
                          <Field>
                            <FieldLabel className="mb-2 block">Repeat booking (optional)</FieldLabel>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {[
                                { id: "none", label: "One-time" },
                                { id: "weekly", label: "Weekly" },
                                { id: "biweekly", label: "Bi-weekly" },
                                { id: "monthly", label: "Monthly" },
                              ].map((r) => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => setRecurring(r.id)}
                                  aria-pressed={recurring === r.id}
                                  className={cn(
                                    "rounded-xl py-2.5 text-sm border transition-all min-h-[44px] min-w-0",
                                    recurring === r.id
                                      ? "bg-midnight text-white border-midnight font-medium"
                                      : "border-border hover:border-midnight/40"
                                  )}
                                >
                                  {r.label}
                                </button>
                              ))}
                            </div>
                            {recurring !== "none" && (
                              <p className="text-xs text-muted-foreground mt-2">
                                We'll create this booking for the next 4 occurrences on the same day & time.
                                You can cancel anytime from your portal.
                              </p>
                            )}
                          </Field>
                        </FieldGroup>
                      </Step>
                    )}

                    {step === 5 && (
                      <Step title="Almost there — your details" desc="We'll send confirmation via email, SMS & WhatsApp.">
                        <FieldGroup className="gap-4">
                          <div className="grid sm:grid-cols-2 gap-3">
                            <Field data-invalid={touched.name && !!errors.name}>
                              <FieldLabel htmlFor="n">Full name</FieldLabel>
                              <Input
                                id="n"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onBlur={() => markTouched("name")}
                                placeholder="Ahmed Al Mansoori"
                                className="bg-soft border-border h-11"
                                aria-invalid={touched.name && !!errors.name}
                              />
                              {touched.name && errors.name && (
                                <p className="text-xs text-destructive">{errors.name}</p>
                              )}
                            </Field>
                            <Field data-invalid={touched.phone && !!errors.phone}>
                              <FieldLabel htmlFor="p">Phone (WhatsApp)</FieldLabel>
                              <Input
                                id="p"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                onBlur={() => markTouched("phone")}
                                placeholder="+971 50 123 4567"
                                className="bg-soft border-border h-11"
                                aria-invalid={touched.phone && !!errors.phone}
                              />
                              {touched.phone && errors.phone && (
                                <p className="text-xs text-destructive">{errors.phone}</p>
                              )}
                            </Field>
                          </div>
                          <Field>
                            <FieldLabel htmlFor="e">Email (optional)</FieldLabel>
                            <Input
                              id="e"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="bg-soft border-border h-11"
                            />
                          </Field>
                          <Field>
                            <FieldLabel className="mb-2 block">Payment method</FieldLabel>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {[
                                { id: "CARD", label: "Card" }, { id: "APPLE", label: "Apple Pay" },
                                { id: "GOOGLE", label: "Google Pay" }, { id: "CASH", label: "Cash" },
                              ].map((p) => (
                                <button
                                  key={p.id}
                                  onClick={() => setPayment(p.id)}
                                  aria-pressed={payment === p.id}
                                  className={cn(
                                    "rounded-xl py-3 text-sm border transition-all flex flex-col items-center gap-1 min-h-[56px] min-w-0",
                                    payment === p.id ? "bg-midnight/[0.03] border-midnight" : "border-border hover:border-midnight/40"
                                  )}
                                >
                                  <CreditCard className={cn("size-4", payment === p.id && "text-gold")} />
                                  {p.label}
                                </button>
                              ))}
                            </div>
                          </Field>

                          {/* Promo code */}
                          <Field>
                            <FieldLabel>Promo code</FieldLabel>
                            {promoApplied ? (
                              <div className="flex items-center gap-2 p-3 rounded-xl bg-success/10 border border-success/30">
                                <CheckCircle2 className="size-4 text-success shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-success">{promoApplied.code}</p>
                                  <p className="text-xs text-success">{promoApplied.label} · −AED {promoApplied.discountAmount}</p>
                                </div>
                                <button onClick={() => { setPromoApplied(null); setPromoCode(""); }} className="text-xs text-success hover:opacity-70 shrink-0">Remove</button>
                              </div>
                            ) : (
                              <div className="flex gap-2">
                                <Input
                                  value={promoCode}
                                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                  placeholder="e.g. LUSTRE15"
                                  className="bg-soft border-border h-11 font-mono uppercase"
                                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyPromo())}
                                />
                                <Button onClick={applyPromo} disabled={promoLoading || !promoCode.trim()} variant="outline" className="rounded-xl h-11 px-5 border-midnight hover:bg-midnight hover:text-white shrink-0">
                                  {promoLoading ? <Spinner className="size-4" /> : "Apply"}
                                </Button>
                              </div>
                            )}
                            <p className="text-[11px] text-muted-foreground">Try LUSTRE15 for 15% off your first booking</p>
                          </Field>
                        </FieldGroup>
                      </Step>
                    )}

                    {step === 6 && (
                      <Step title="Review & confirm" desc="Double-check the details below before booking.">
                        <div className="bg-soft border border-border rounded-2xl p-5 flex flex-col gap-3 text-sm">
                          <Row k="Vehicle" v={VEHICLES.find(v => v.type === vehicle)?.label ?? ""} />
                          <Row k="Service" v={SERVICES.find(s => s.slug === service)?.name ?? ""} />
                          <Row k="Add-ons" v={addons.length ? addons.map(a => ADDONS.find(x => x.slug === a)?.name).join(", ") : "None"} />
                          <Row k="Location" v={`${AREAS.find(a => a.slug === area)?.name}, ${address}`} />
                          <Row k="Schedule" v={date && time ? `${date} · ${time}` : "ASAP (urgent)"} />
                          <Row k="Name" v={name} />
                          <Row k="Phone" v={phone} />
                          <Row k="Payment" v={payment} />
                        </div>
                        <div className="mt-4 bg-midnight text-white rounded-2xl p-5">
                          {quote.lines.map((l, i) => (
                            <div key={i} className="flex justify-between text-sm py-1">
                              <span className={l.amount < 0 ? "text-success" : "text-white/60"}>{l.label}</span>
                              <span className={l.amount < 0 ? "text-success" : "text-white"}>{l.amount < 0 ? "−" : ""}AED {Math.abs(l.amount)}</span>
                            </div>
                          ))}
                          {promoApplied && (
                            <div className="flex justify-between text-sm py-1">
                              <span className="text-success">Promo ({promoApplied.code})</span>
                              <span className="text-success">−AED {promoApplied.discountAmount}</span>
                            </div>
                          )}
                          <div className="flex justify-between pt-3 mt-2 border-t border-white/10">
                            <span className="font-medium">Total (incl. VAT)</span>
                            <span className="font-display text-xl font-medium text-gold-gradient">{formatAED(finalTotal)}</span>
                          </div>
                        </div>
                      </Step>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer nav */}
            {!done && (
              <div className="px-4 sm:px-6 py-4 border-t border-border flex items-center justify-between gap-3 shrink-0">
                <Button variant="ghost" onClick={back} disabled={step === 0} className="gap-1 rounded-full shrink-0">
                  <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Back</span>
                </Button>
                {/* validation hint */}
                <div className="hidden sm:block text-xs text-muted-foreground text-center flex-1 min-w-0">
                  {!canProceed && step === 3 && "Enter your full address to continue"}
                  {!canProceed && step === 4 && "Select a date and time to continue"}
                  {!canProceed && step === 5 && "Enter your name and phone to continue"}
                  {canProceed && step < STEPS.length - 1 && <span className="text-muted-foreground/60">Press → to continue</span>}
                </div>
                {step < STEPS.length - 1 ? (
                  <Button onClick={next} disabled={!canProceed} className="rounded-full bg-midnight text-white hover:bg-midnight-2 font-medium gap-1 shrink-0">
                    Continue <ChevronRight className="size-4" />
                  </Button>
                ) : (
                  <Button onClick={confirm} disabled={loading} className="rounded-full bg-gold-gradient text-midnight font-semibold gap-1 shrink-0">
                    {loading ? <><Spinner className="size-4" /> Confirming…</> : <>Confirm Booking <CheckCircle2 className="size-4" /></>}
                  </Button>
                )}
              </div>
            )}

            {/* Mobile price bar */}
            {!done && (
              <div className="md:hidden bg-midnight text-white px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] flex items-center justify-between border-t border-white/10 shrink-0">
                <div>
                  <p className="text-[10px] text-white/50 uppercase tracking-wider">Total</p>
                  <p className="font-display text-lg font-medium text-gold-gradient">{formatAED(finalTotal)}</p>
                </div>
                <p className="text-[10px] text-white/40">{quote.durationMin}m · incl. VAT</p>
              </div>
            )}
          </div>

          {/* Sidebar quote — desktop only, sticky on md+ */}
          <div className="hidden md:flex flex-col section-dark p-5 overflow-y-auto nice-scroll">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="size-5 text-gold" />
              <h3 className="font-display font-medium text-white">Live price</h3>
            </div>

            <div className="flex flex-col gap-2 mb-4">
              {quote.lines.map((l, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className={l.amount < 0 ? "text-success" : "text-white/50"}>{l.label}</span>
                  <span className={l.amount < 0 ? "text-success" : "text-white/80"}>{l.amount < 0 ? "−" : ""}AED {Math.abs(l.amount)}</span>
                </div>
              ))}
              {promoApplied && (
                <div className="flex justify-between text-xs pt-2 border-t border-white/10">
                  <span className="text-success">Promo ({promoApplied.code})</span>
                  <span className="text-success">−AED {promoApplied.discountAmount}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-gold/10 border border-gold/20 p-4 mt-auto">
              <p className="text-xs text-white/50">Total to pay</p>
              <p className="font-display text-3xl font-medium text-gold-gradient">{formatAED(finalTotal)}</p>
              <p className="text-[11px] text-white/40 mt-1">Incl. 5% VAT · {quote.durationMin}m service{promoApplied ? " · promo applied" : ""}</p>
            </div>

            <div className="mt-4 flex flex-col gap-2 text-xs text-white/40">
              <p className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-gold" /> Free cancel up to 4h before</p>
              <p className="flex items-center gap-2"><CheckCircle2 className="size-3.5 text-gold" /> Insured & vetted detailers</p>
              <p className="flex items-center gap-2"><Sparkles className="size-3.5 text-gold" /> Eco-friendly products</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Step({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-lg sm:text-xl font-medium">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 mb-5">{desc}</p>
      {children}
    </div>
  );
}

function SummaryChip({ icon: Icon, label, onClick }: { icon: React.ElementType; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-soft border border-border text-xs font-medium text-foreground/70 hover:border-gold/40 hover:text-gold transition-colors min-h-[28px]"
    >
      <Icon className="size-3 text-gold shrink-0" />
      <span className="max-w-[120px] sm:max-w-[140px] truncate">{label}</span>
    </button>
  );
}

function Row({ k, v, bold }: { k: string; v: string; bold?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground shrink-0">{k}</span>
      <span className={cn("text-right min-w-0 break-words", bold && "font-semibold")}>{v}</span>
    </div>
  );
}
