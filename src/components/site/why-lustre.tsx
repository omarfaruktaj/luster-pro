"use client";

import { motion } from "framer-motion";
import {
  CalendarCheck, Sparkles, Truck, ShieldCheck, Leaf, Clock, Award, Users,
  ArrowRight, Handshake, Briefcase, Star, MapPin,
} from "lucide-react";
import { useApp } from "@/lib/client/store";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "./services";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";

const PROCESS = [
  {
    n: "01", icon: CalendarCheck, title: "Book in 60 seconds", time: "~1 min",
    desc: "Pick your vehicle, service, time and location. Get an instant price.",
    details: ["6 vehicle types", "6 services + add-ons", "Live smart pricing"],
  },
  {
    n: "02", icon: Truck, title: "We come to you", time: "30-50 min",
    desc: "Our crew arrives at your doorstep — home, office or apartment basement.",
    details: ["16 Dubai areas", "GPS-tracked arrival", "Fully equipped team"],
  },
  {
    n: "03", icon: Sparkles, title: "Showroom result", time: "25-180 min",
    desc: "Premium eco-friendly products, trained detailers, flawless finish.",
    details: ["Waterless method", "Two-bucket wash", "Zero swirls guaranteed"],
  },
  {
    n: "04", icon: ShieldCheck, title: "Pay & relax", time: "Instant",
    desc: "Pay online or cash. Confirmation via email, SMS & WhatsApp.",
    details: ["Card · Apple · Google Pay", "Cash on completion", "Loyalty points earned"],
  },
];

const WHY = [
  { icon: Leaf, title: "Eco-Friendly", desc: "Waterless methods save up to 200L per wash. pH-neutral, biodegradable products." },
  { icon: Award, title: "Premium Quality", desc: "Trained detailers, two-bucket method, soft microfibre — zero swirls." },
  { icon: Clock, title: "Always On Time", desc: "99.2% on-time rate across Dubai. Same-day slots 7am–11pm." },
  { icon: Users, title: "Trusted by Thousands", desc: "127,840+ cars serviced. 2,147 five-star reviews. Insured & vetted crews." },
];

export function WhyLustre() {
  const { setBookingOpen } = useApp();

  return (
    <>
      {/* Process — dark band */}
      <section className="relative py-28 lg:py-40 section-dark overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        {/* glow accents */}
        <div className="absolute top-1/3 left-1/4 size-72 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 size-80 rounded-full bg-info/5 blur-3xl" />

        <div className="container mx-auto px-4 relative">
          <SectionHeader
            dark
            eyebrow="How It Works"
            title="From booking to sparkle, in four steps"
            subtitle="The simplest, fastest way to keep your car showroom-fresh in Dubai — no driving, no waiting, no water waste."
          />

          {/* Desktop: horizontal timeline with animated connector */}
          <div className="mt-16 hidden lg:block relative">
            {/* Animated connector line */}
            <div className="absolute top-[44px] left-[10%] right-[10%] h-px overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="h-full origin-left bg-gradient-to-r from-transparent via-gold/40 to-transparent"
              />
            </div>

            <Stagger className="grid grid-cols-4 gap-4" gap={0.15}>
              {PROCESS.map((p) => (
                <StaggerItem key={p.n}>
                  <div className="relative text-center group">
                    {/* Step circle with number */}
                    <div className="relative mx-auto w-22 h-22 mb-6">
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        className="relative size-22 rounded-3xl glass-strong grid place-items-center transition-all group-hover:border-gold/40"
                      >
                        <p.icon className="size-8 text-gold" />
                        {/* pulse ring */}
                        <span className="absolute inset-0 rounded-3xl border border-gold/20" />
                      </motion.div>
                      {/* step number badge */}
                      <span className="absolute -top-1 -right-1 size-8 rounded-full bg-gold-gradient grid place-items-center text-xs font-bold text-midnight shadow-lg">
                        {p.n}
                      </span>
                      {/* time estimate chip */}
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full glass text-[10px] font-medium text-gold whitespace-nowrap">
                        {p.time}
                      </span>
                    </div>
                    {/* content */}
                    <h3 className="font-display text-xl font-medium text-white mt-2">{p.title}</h3>
                    <p className="text-sm text-white/50 mt-2 max-w-[15rem] mx-auto leading-relaxed">{p.desc}</p>
                    {/* detail points */}
                    <ul className="mt-4 space-y-1.5">
                      {p.details.map((d) => (
                        <li key={d} className="flex items-center justify-center gap-1.5 text-xs text-white/40">
                          <span className="size-1 rounded-full bg-gold/60" /> {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          {/* Mobile: vertical timeline */}
          <div className="mt-12 lg:hidden space-y-6">
            {PROCESS.map((p, i) => (
              <Reveal key={p.n} delay={i * 0.08}>
                <div className="flex gap-4">
                  {/* vertical line + number */}
                  <div className="flex flex-col items-center shrink-0">
                    <div className="relative size-14 rounded-2xl glass grid place-items-center">
                      <p.icon className="size-6 text-gold" />
                      <span className="absolute -top-1 -right-1 size-5 rounded-full bg-gold-gradient grid place-items-center text-[9px] font-bold text-midnight">{p.n}</span>
                    </div>
                    {i < PROCESS.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-gold/30 to-transparent mt-2 min-h-[40px]" />}
                  </div>
                  {/* content */}
                  <div className="flex-1 pb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-medium text-white">{p.title}</h3>
                      <span className="px-2 py-0.5 rounded-full glass text-[10px] font-medium text-gold">{p.time}</span>
                    </div>
                    <p className="text-sm text-white/50 mt-1.5">{p.desc}</p>
                    <ul className="mt-2 space-y-1">
                      {p.details.map((d) => (
                        <li key={d} className="flex items-center gap-1.5 text-xs text-white/40">
                          <span className="size-1 rounded-full bg-gold/60" /> {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* CTA row */}
          <Reveal delay={0.3} className="mt-14 text-center">
            <Magnetic strength={0.3}>
              <Button
                size="lg"
                onClick={() => setBookingOpen(true)}
                className="h-14 px-8 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2"
              >
                <CalendarCheck className="size-5" /> Start booking — it takes 60 seconds
              </Button>
            </Magnetic>
            <p className="mt-4 text-xs text-white/40">No signup required · Same-day slots · Free cancellation up to 4h before</p>
          </Reveal>
        </div>
      </section>

      {/* Why Lustre — light */}
      <section className="relative py-28 lg:py-40">
        <div className="container mx-auto px-4">
          <SectionHeader
            eyebrow="Why Lustre"
            title="The trusted choice of Dubai's drivers"
            subtitle="We obsess over the details so your car always looks its best — and so booking takes seconds, not hours."
          />
          <div className="mt-16 grid sm:grid-cols-2 gap-5 max-w-5xl mx-auto">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06}>
                <Card className="rounded-3xl border-border p-7 lift ring-gold-hover h-full flex gap-5">
                  <div className="size-14 rounded-2xl bg-soft border border-border grid place-items-center shrink-0">
                    <w.icon className="size-7 text-gold" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-medium">{w.title}</h3>
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{w.desc}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function PartnerSection() {
  return (
    <section className="relative py-28 lg:py-40 bg-soft">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-5">
          <Reveal>
            <Card className="rounded-[2rem] bg-midnight text-white border-0 p-9 h-full relative overflow-hidden ring-gold-hover">
              <div className="absolute -top-16 -right-16 size-56 rounded-full bg-gold/10 blur-3xl" />
              <div className="relative">
                <div className="size-14 rounded-2xl bg-gold/15 border border-gold/20 grid place-items-center mb-6">
                  <Handshake className="size-7 text-gold" />
                </div>
                <span className="eyebrow text-gold">Partner Program</span>
                <h3 className="font-display text-3xl font-medium mt-3">Grow with Dubai's #1 mobile car wash</h3>
                <p className="text-white/55 mt-4 leading-relaxed">
                  Building managers, real-estate agents, auto dealers — offer Lustre to your residents and clients
                  and earn recurring commission. White-label options available.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm text-white/80">
                  {["Up to 15% recurring commission", "Co-branded landing pages", "Dedicated partner dashboard", "Monthly payouts"].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <span className="size-1.5 rounded-full bg-gold" /> {f}
                    </li>
                  ))}
                </ul>
                <Button className="mt-7 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 gap-2">
                  Become a Partner <ArrowRight className="size-4" />
                </Button>
              </div>
            </Card>
          </Reveal>

          <Reveal delay={0.08}>
            <Card className="rounded-[2rem] border-border p-9 h-full relative overflow-hidden lift ring-gold-hover">
              <div className="absolute -bottom-16 -left-16 size-56 rounded-full bg-info/5 blur-3xl" />
              <div className="relative">
                <div className="size-14 rounded-2xl bg-soft border border-border grid place-items-center mb-6">
                  <Briefcase className="size-7 text-gold" />
                </div>
                <span className="eyebrow">Careers</span>
                <h3 className="font-display text-3xl font-medium mt-3">Join Dubai's fastest-growing detailing team</h3>
                <p className="text-muted-foreground mt-4 leading-relaxed">
                  We're hiring detailers, crew leads, fleet account managers and tech talent. Premium pay,
                  training, visa sponsorship and a path to grow with a scaling startup.
                </p>
                <div className="mt-6 space-y-2">
                  {["Senior Detailer (Marina)", "Fleet Account Manager", "Mobile App Engineer", "Operations Lead"].map((r) => (
                    <div key={r} className="flex items-center justify-between p-3.5 rounded-2xl bg-soft border border-border hover:border-midnight transition-colors">
                      <span className="text-sm font-medium">{r}</span>
                      <span className="text-xs text-gold flex items-center gap-1">Apply <ArrowRight className="size-3" /></span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { setBookingOpen, scrollTo } = useApp();
  return (
    <section className="relative py-28 lg:py-40 overflow-hidden">
      <div className="container mx-auto px-4">
        <Reveal>
          <div className="relative rounded-[2.5rem] overflow-hidden section-dark bg-hero-radial p-10 lg:p-20 text-center">
            <div className="absolute inset-0 bg-grid opacity-30" />
            <div className="relative">
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(5)].map((_, i) => <Star key={i} className="size-5 text-gold" fill="currentColor" />)}
              </div>
              <h2 className="font-display h-section font-medium text-white max-w-3xl mx-auto">
                Your car deserves the <span className="text-gold-gradient">Lustre</span> treatment.
              </h2>
              <p className="mt-5 text-lg text-white/55 max-w-xl mx-auto">
                Join 127,840+ Dubai drivers who trust Lustre. Same-day slots available — your showroom shine is one tap away.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Magnetic strength={0.3}>
                  <Button
                    size="lg"
                    onClick={() => setBookingOpen(true)}
                    className="h-14 px-8 text-base rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2"
                  >
                    <CalendarCheck className="size-5" /> Book Service Now
                  </Button>
                </Magnetic>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => scrollTo("areas")}
                  className="h-14 px-8 text-base rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2"
                >
                  <MapPin className="size-5" /> Check Coverage
                </Button>
              </div>
              <p className="mt-6 text-xs text-white/40">From AED 49 · Free cancellation · Insured & vetted · Eco-friendly</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
