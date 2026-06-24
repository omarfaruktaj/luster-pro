"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Droplets, Sparkles, Gem, Shield, Wind, Wrench, ArrowUpRight, Clock, Check } from "lucide-react";
import { SERVICES } from "@/lib/data";
import { useApp } from "@/lib/client/store";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { Magnetic } from "@/components/premium/magnetic";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, React.ElementType> = {
  droplets: Droplets, sparkles: Sparkles, gem: Gem, shield: Shield, wind: Wind, wrench: Wrench,
};

export function SectionHeader({
  eyebrow, title, subtitle, center = true, dark = false, className,
}: { eyebrow: string; title: string; subtitle?: string; center?: boolean; dark?: boolean; className?: string; }) {
  return (
    <Reveal className={center ? "text-center max-w-3xl mx-auto" : "max-w-3xl" + (className ? " " + className : "")}>
      <span className={dark ? "eyebrow text-gold" : "eyebrow"}>{eyebrow}</span>
      <h2 className={`font-display h-section font-medium mt-5 ${dark ? "text-white" : ""}`}>{title}</h2>
      {subtitle && (
        <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-white/55" : "text-muted-foreground"}`}>{subtitle}</p>
      )}
    </Reveal>
  );
}

export function Services() {
  const { openBookingWith } = useApp();

  return (
    <section id="services" className="relative py-28 lg:py-40">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Our Services"
          title="Showroom-grade care, at your doorstep"
          subtitle="From a 25-minute express refresh to multi-stage ceramic coating. Every service uses premium eco-friendly products and trained detailers."
        />

        <Stagger className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5" gap={0.07}>
          {SERVICES.map((s) => {
            const Icon = ICONS[s.icon] ?? Sparkles;
            return (
              <StaggerItem key={s.slug}>
                <Card className="group relative h-full rounded-3xl py-0 border-border overflow-hidden lift ring-gold-hover">
                  {/* Image header */}
                  <div className="relative h-44 overflow-hidden bg-midnight">
                    <Image
                      src={`/images/${(["gallery-1","gallery-2","gallery-3","service-detail","gallery-2","gallery-3"][SERVICES.indexOf(s)] || "gallery-1")}.jpg`}
                      alt={s.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover opacity-80 transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/40 to-transparent" />
                    <div className="absolute top-4 left-4 size-11 rounded-2xl glass grid place-items-center">
                      <Icon className="size-5 text-gold" />
                    </div>
                    {s.popular && (
                      <Badge className="absolute top-4 right-4 bg-gold-gradient text-midnight font-semibold border-0">
                        Popular
                      </Badge>
                    )}
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/50">From</p>
                        <p className="font-display text-2xl font-medium text-white">AED {s.basePrice}</p>
                      </div>
                      <span className="text-xs text-white/60 flex items-center gap-1">
                        <Clock className="size-3" /> {s.durationMin}m
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <h3 className="font-display text-xl font-medium">{s.name}</h3>
                    <p className="text-sm text-gold mt-0.5 font-medium">{s.tagline}</p>
                    <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{s.description}</p>

                    <ul className="mt-5 space-y-2">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-sm text-foreground/80">
                          <Check className="size-3.5 text-gold shrink-0" /> {f}
                        </li>
                      ))}
                    </ul>

                    <Magnetic strength={0.25} className="block mt-6">
                      <button
                        onClick={() => openBookingWith({ service: s.slug })}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-medium border border-border hover:border-midnight hover:bg-midnight hover:text-white transition-all"
                      >
                        Book this service <ArrowUpRight className="size-4" />
                      </button>
                    </Magnetic>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
