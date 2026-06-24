"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Calculator, MessageCircle, Star, Clock, Check, ShieldCheck, ChevronRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/client/store";
import { Reveal } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";
import { CONTACT } from "@/config/site";
import type { ServiceMeta, AreaMeta } from "@/lib/seo";

interface Props {
  service: ServiceMeta;
  area: AreaMeta;
  faqs: { q: string; a: string }[];
}

export function SeoLandingClient({ service, area, faqs }: Props) {
  const { setBookingOpen } = useApp();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative section-dark bg-hero-radial py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl">
            <motion.nav
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1.5 text-xs text-white/50 mb-6"
            >
              <Link href="/" className="hover:text-gold">Home</Link>
              <ChevronRight className="size-3" />
              <span className="text-gold">{service.name}</span>
              <ChevronRight className="size-3" />
              <span className="text-white/70">{area.name}</span>
            </motion.nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-6"
            >
              <span className="flex size-2 rounded-full bg-success pulse-ring" />
              <span className="text-white/70">Servicing {area.homes} in</span>
              <span className="text-gold font-semibold">{area.name}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.05]"
            >
              {service.name} <span className="text-gold-gradient">{area.name}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed"
            >
              {service.description} {area.blurb} Book in under 60 seconds — our crew comes to you.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Magnetic strength={0.3}>
                <Button size="lg" onClick={() => setBookingOpen(true)} className="h-13 px-7 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
                  <Calendar className="size-5" /> Book Now — AED {service.basePrice}
                </Button>
              </Magnetic>
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                <Button size="lg" variant="outline" className="h-13 px-6 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2">
                  <MessageCircle className="size-5" /> WhatsApp
                </Button>
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/50"
            >
              <span className="flex items-center gap-1.5"><Star className="size-4 text-gold" fill="currentColor" /> 4.9 / 5</span>
              <span className="flex items-center gap-1.5"><Clock className="size-4 text-gold" /> {area.responseMin} min response</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-gold" /> Eco-friendly</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Service + area details */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Reveal>
                <h2 className="font-display text-3xl lg:text-4xl font-medium">
                  {service.name} in {area.name}
                </h2>
                <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                  Looking for reliable {service.name.toLowerCase()} in {area.name}? Lustre brings premium, eco-friendly
                  car care directly to your doorstep. {area.blurb} Our trained detailers arrive fully equipped,
                  delivering showroom-grade results in {service.durationMin} minutes — no water waste, no mess.
                </p>
              </Reveal>

              <Reveal delay={0.05}>
                <Card className="rounded-3xl border-border p-6">
                  <h3 className="font-medium mb-4">What's included</h3>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {service.features.map((f) => (
                      <div key={f} className="flex items-center gap-2.5">
                        <span className="size-5 rounded-full bg-gold/15 grid place-items-center shrink-0"><Check className="size-3 text-gold" /></span>
                        <span className="text-sm">{f}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </Reveal>

              <Reveal delay={0.1}>
                <Card className="rounded-3xl bg-midnight text-white border-0 p-6">
                  <h3 className="font-medium mb-3">Why {area.name} customers choose Lustre</h3>
                  <div className="grid sm:grid-cols-2 gap-4 mt-4">
                    <div><p className="font-display text-2xl font-medium text-gold">{area.responseMin} min</p><p className="text-xs text-white/50">average response time</p></div>
                    <div><p className="font-display text-2xl font-medium text-gold">{area.homes}</p><p className="text-xs text-white/50">in our coverage zone</p></div>
                    <div><p className="font-display text-2xl font-medium text-gold">4.9★</p><p className="text-xs text-white/50">2,147 reviews</p></div>
                    <div><p className="font-display text-2xl font-medium text-gold">7am–11pm</p><p className="text-xs text-white/50">daily, same-day slots</p></div>
                  </div>
                </Card>
              </Reveal>
            </div>

            {/* Sidebar */}
            <div className="lg:sticky lg:top-24 h-fit space-y-4">
              <Reveal delay={0.1}>
                <Card className="rounded-3xl border-border p-6 shadow-premium">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium">Pricing in {area.name}</h3>
                    <Badge className="bg-gold/15 text-gold border-0">From</Badge>
                  </div>
                  <p className="font-display text-4xl font-medium text-gold-gradient">AED {service.basePrice}</p>
                  <p className="text-xs text-muted-foreground mt-1">{service.durationMin} min service · incl. VAT</p>
                  <Button onClick={() => setBookingOpen(true)} className="w-full mt-5 rounded-full bg-midnight text-white h-12 hover:bg-midnight-2 gap-2">
                    <Calendar className="size-4" /> Book this service
                  </Button>
                  <Link href="/"><Button variant="outline" className="w-full mt-2 rounded-full border-border gap-2">
                    <Calculator className="size-4" /> Get exact quote
                  </Button></Link>
                </Card>
              </Reveal>

              <Reveal delay={0.15}>
                <Card className="rounded-3xl bg-soft border-border p-5">
                  <div className="flex items-center gap-2 mb-3"><Phone className="size-4 text-gold" /><span className="text-sm font-medium">Prefer to talk?</span></div>
                  <a href={`tel:${CONTACT.phone}`} className="block text-lg font-medium hover:text-gold">{CONTACT.phoneDisplay}</a>
                  <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener" className="block text-sm text-success mt-1 hover:underline">WhatsApp us →</a>
                </Card>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 lg:py-28 bg-soft">
        <div className="container mx-auto px-4 max-w-3xl">
          <Reveal>
            <span className="eyebrow">FAQ</span>
            <h2 className="font-display text-3xl lg:text-4xl font-medium mt-4">
              {service.name} {area.name} — your questions answered
            </h2>
          </Reveal>
          <div className="mt-10 space-y-3">
            {faqs.map((f, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <Card className="rounded-2xl border-border p-5">
                  <h3 className="font-medium">{f.q}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.a}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <Reveal>
            <div className="relative rounded-[2.5rem] overflow-hidden section-dark bg-hero-radial p-10 lg:p-16 text-center">
              <div className="absolute inset-0 bg-grid opacity-30" />
              <div className="relative">
                <h2 className="font-display text-3xl lg:text-4xl font-medium text-white max-w-2xl mx-auto">
                  Ready for {service.name.toLowerCase()} in {area.name}?
                </h2>
                <p className="mt-4 text-white/55 max-w-xl mx-auto">Book in 60 seconds. Same-day slots available.</p>
                <Magnetic strength={0.3}>
                  <Button size="lg" onClick={() => setBookingOpen(true)} className="mt-7 h-14 px-8 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
                    <Calendar className="size-5" /> Book Service Now
                  </Button>
                </Magnetic>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
