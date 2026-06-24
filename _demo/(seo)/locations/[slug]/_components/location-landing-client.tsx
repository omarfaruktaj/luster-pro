"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, MessageCircle, Clock, ArrowRight, ChevronRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/client/store";
import { Reveal } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";
import { CONTACT } from "@/config/site";
import type { AreaMeta, ServiceMeta } from "@/lib/seo";

export function LocationLandingClient({ area, services }: { area: AreaMeta; services: ServiceMeta[] }) {
  const { setBookingOpen } = useApp();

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
              <span className="text-white/70">Areas</span>
              <ChevronRight className="size-3" />
              <span className="text-gold">{area.name}</span>
            </motion.nav>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-6">
              <MapPin className="size-3 text-gold" />
              <span className="text-white/70">Servicing {area.homes}</span>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 }} className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.05]">
              Mobile Car Wash <span className="text-gold-gradient">{area.name}</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed">
              {area.blurb} Book in under 60 seconds — our crew arrives at your doorstep in {area.responseMin} minutes on average.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }} className="mt-8 flex flex-wrap gap-3">
              <Magnetic strength={0.3}>
                <Button size="lg" onClick={() => setBookingOpen(true)} className="h-13 px-7 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
                  <Calendar className="size-5" /> Book Service
                </Button>
              </Magnetic>
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                <Button size="lg" variant="outline" className="h-13 px-6 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2">
                  <MessageCircle className="size-5" /> WhatsApp
                </Button>
              </a>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              <div className="glass rounded-2xl p-4 text-center"><p className="font-display text-2xl font-medium text-gold">{area.responseMin}m</p><p className="text-[10px] text-white/50">avg response</p></div>
              <div className="glass rounded-2xl p-4 text-center"><p className="font-display text-2xl font-medium text-gold">4.9★</p><p className="text-[10px] text-white/50">2,147 reviews</p></div>
              <div className="glass rounded-2xl p-4 text-center"><p className="font-display text-2xl font-medium text-gold">7am-11pm</p><p className="text-[10px] text-white/50">daily</p></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services in this area */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <Reveal>
            <span className="eyebrow">Our Services in {area.name}</span>
            <h2 className="font-display text-3xl lg:text-4xl font-medium mt-4">All our services, available in {area.name}</h2>
          </Reveal>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.05}>
                <Card className="rounded-3xl border-border p-6 lift ring-gold-hover h-full">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-medium">{s.name}</h3>
                    <Badge className="bg-gold/15 text-gold border-0">AED {s.basePrice}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{s.tagline}</p>
                  <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1"><Clock className="size-3" /> {s.durationMin} min</p>
                  <div className="mt-4 flex gap-2">
                    <Button size="sm" onClick={() => setBookingOpen(true)} className="rounded-full bg-midnight text-white gap-1 flex-1">Book <ArrowRight className="size-3.5" /></Button>
                    <Link href={`/${s.slug}-${area.slug}`} className="flex-1"><Button size="sm" variant="outline" className="w-full rounded-full border-border">Details</Button></Link>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28 bg-soft">
        <div className="container mx-auto px-4">
          <Reveal>
            <div className="relative rounded-[2.5rem] overflow-hidden section-dark bg-hero-radial p-10 lg:p-16 text-center">
              <div className="absolute inset-0 bg-grid opacity-30" />
              <div className="relative">
                <h2 className="font-display text-3xl lg:text-4xl font-medium text-white max-w-2xl mx-auto">Car wash in {area.name}, done right</h2>
                <p className="mt-4 text-white/55 max-w-xl mx-auto">Book in 60 seconds. Same-day slots available.</p>
                <Magnetic strength={0.3}>
                  <Button size="lg" onClick={() => setBookingOpen(true)} className="mt-7 h-14 px-8 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
                    <Calendar className="size-5" /> Book Service Now
                  </Button>
                </Magnetic>
                <a href={`tel:${CONTACT.phone}`} className="mt-4 block text-sm text-white/50 hover:text-gold">or call {CONTACT.phoneDisplay}</a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
