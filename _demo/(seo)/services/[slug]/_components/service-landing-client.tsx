"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, Calculator, MessageCircle, Star, Clock, Check, ShieldCheck, Sparkles, ChevronRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Reveal } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";
import { SEO_AREAS } from "@/lib/seo";
import { CONTACT } from "@/config/site";
import type { ServiceMeta } from "@/lib/seo";

export function ServiceLandingClient({ service }: { service: ServiceMeta }) {
  const { setBookingOpen } = useApp();
  const nav = useNav();

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative section-dark bg-hero-radial py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl">
            <motion.nav initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs text-white/50 mb-6">
              <Link href="/" className="hover:text-gold">Home</Link>
              <ChevronRight className="size-3" />
              <span className="text-gold">{service.name}</span>
            </motion.nav>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-6">
              <Sparkles className="size-3 text-gold" />
              <span className="text-white/70">{service.tagline}</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }} className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.05]">
              {service.name} <span className="text-gold-gradient">Dubai</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed">
              {service.description} Book in under 60 seconds — our crew comes to your doorstep anywhere in Dubai.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }} className="mt-8 flex flex-wrap gap-3">
              <Magnetic strength={0.3}>
                <Button size="lg" onClick={() => setBookingOpen(true)} className="h-13 px-7 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
                  <Calendar className="size-5" /> Book Now — AED {service.basePrice}
                </Button>
              </Magnetic>
              <Button size="lg" variant="outline" onClick={() => nav.goHomeAndScroll("pricing")} className="h-13 px-6 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2">
                <Calculator className="size-5" /> Get Quote
              </Button>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/50">
              <span className="flex items-center gap-1.5"><Star className="size-4 text-gold" fill="currentColor" /> 4.9 / 5</span>
              <span className="flex items-center gap-1.5"><Clock className="size-4 text-gold" /> {service.durationMin} min</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-gold" /> Eco-friendly</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Reveal>
                <h2 className="font-display text-3xl lg:text-4xl font-medium">What's included</h2>
                <div className="mt-6 grid sm:grid-cols-2 gap-3">
                  {service.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5 p-4 rounded-2xl bg-card border border-border">
                      <span className="size-5 rounded-full bg-gold/15 grid place-items-center shrink-0"><Check className="size-3 text-gold" /></span>
                      <span className="text-sm">{f}</span>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.05}>
                <h2 className="font-display text-3xl lg:text-4xl font-medium">Why choose Lustre</h2>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  Every {service.name.toLowerCase()} is performed by trained, insured detailers using premium eco-friendly products.
                  We come to your home, office or apartment — no driving, no waiting, no water waste. Our two-bucket method
                  and soft microfibre guarantee a swirl-free, showroom-grade finish every time.
                </p>
              </Reveal>

              {/* Areas covered */}
              <Reveal delay={0.1}>
                <h3 className="font-display text-xl font-medium mb-4">Areas we cover</h3>
                <div className="flex flex-wrap gap-2">
                  {SEO_AREAS.map((a) => (
                    <Link key={a.slug} href={`/${service.slug}-${a.slug}`} className="px-3.5 py-2 rounded-full bg-card border border-border text-sm text-muted-foreground hover:text-midnight hover:border-midnight transition-colors">
                      {a.emoji} {a.name}
                    </Link>
                  ))}
                </div>
              </Reveal>
            </div>

            {/* Sidebar */}
            <div className="lg:sticky lg:top-24 h-fit space-y-4">
              <Reveal delay={0.1}>
                <Card className="rounded-3xl border-border p-6 shadow-premium">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium">Pricing</h3>
                    <Badge className="bg-gold/15 text-gold border-0">From</Badge>
                  </div>
                  <p className="font-display text-4xl font-medium text-gold-gradient">AED {service.basePrice}</p>
                  <p className="text-xs text-muted-foreground mt-1">{service.durationMin} min service · incl. VAT</p>
                  <Button onClick={() => setBookingOpen(true)} className="w-full mt-5 rounded-full bg-midnight text-white h-12 hover:bg-midnight-2 gap-2">
                    <Calendar className="size-4" /> Book this service
                  </Button>
                  <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                    <Button variant="outline" className="w-full mt-2 rounded-full border-success/40 text-success hover:bg-success/10 gap-2">
                      <MessageCircle className="size-4" /> WhatsApp us
                    </Button>
                  </a>
                </Card>
              </Reveal>
              <Reveal delay={0.15}>
                <Card className="rounded-3xl bg-soft border-border p-5">
                  <div className="flex items-center gap-2 mb-3"><Phone className="size-4 text-gold" /><span className="text-sm font-medium">Prefer to talk?</span></div>
                  <a href={`tel:${CONTACT.phone}`} className="block text-lg font-medium hover:text-gold">{CONTACT.phoneDisplay}</a>
                  <p className="text-xs text-muted-foreground mt-1">{CONTACT.hours}</p>
                </Card>
              </Reveal>
            </div>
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
                <h2 className="font-display text-3xl lg:text-4xl font-medium text-white max-w-2xl mx-auto">Ready for {service.name.toLowerCase()}?</h2>
                <p className="mt-4 text-white/55 max-w-xl mx-auto">Book in 60 seconds. Same-day slots available across Dubai.</p>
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
