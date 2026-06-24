"use client";

import { motion } from "framer-motion";
import { Clock, ArrowUpRight, Search, Home, Zap } from "lucide-react";
import { AREAS, SEO_COMBOS } from "@/lib/data";
import { useApp } from "@/lib/client/store";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "./services";
import { Input } from "@/components/ui/input";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export function AreasServed() {
  const { openBookingWith } = useApp();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return AREAS;
    const q = query.toLowerCase();
    return AREAS.filter((a) => a.name.toLowerCase().includes(q) || a.short.toLowerCase().includes(q));
  }, [query]);

  return (
    <section id="areas" className="relative py-28 lg:py-40 bg-soft">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 bg-dots opacity-40 pointer-events-none" aria-hidden="true" />
      <div className="container mx-auto px-4 relative">
        <SectionHeader
          eyebrow="Areas Served"
          title="Doorstep service across all of Dubai"
          subtitle="16+ neighbourhoods covered with dedicated crews and 30–50 minute average response times. Don't see yours? We likely still cover it — just ask."
        />

        <Reveal className="mt-10 max-w-md mx-auto relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your area… e.g. Marina, JVC, Palm"
            className="pl-11 h-12 rounded-full border-border bg-card"
            aria-label="Search areas"
          />
        </Reveal>

        <Stagger className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4" gap={0.04}>
          {filtered.map((area) => {
            // Response-time tier for the visual indicator
            const tier = area.responseMin <= 35 ? "fast" : area.responseMin <= 45 ? "standard" : "extended";
            const tierColor = tier === "fast" ? "text-success" : tier === "standard" ? "text-gold" : "text-muted-foreground";
            const tierBars = tier === "fast" ? 3 : tier === "standard" ? 2 : 1;
            return (
              <StaggerItem key={area.slug}>
                <Card
                  onClick={() => openBookingWith({ area: area.slug })}
                  className="group relative border-border rounded-3xl p-0 overflow-hidden lift ring-gold-hover cursor-pointer h-full bg-card flex flex-col"
                >
                  {/* Top accent bar */}
                  <div className="h-1 bg-gradient-to-r from-gold via-gold-soft to-gold-deep opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="p-5 flex flex-col flex-1">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="size-12 rounded-2xl bg-secondary grid place-items-center text-2xl transition-transform group-hover:scale-110 group-hover:-rotate-3 duration-500">
                        {area.emoji}
                      </div>
                      {area.popular && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold/15 text-gold text-[9px] font-bold uppercase tracking-wider">
                          <Zap className="size-2.5 fill-gold" /> Hot
                        </span>
                      )}
                    </div>

                    {/* Name + short */}
                    <h3 className="font-display text-lg font-medium mt-4 group-hover:text-gold transition-colors leading-tight">{area.name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{area.short}</p>

                    {/* Homes stat */}
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Home className="size-3" />
                      <span>{area.homes}</span>
                    </div>

                    {/* Footer: response time visual */}
                    <div className="mt-auto pt-4 border-t border-border flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                          {[1, 2, 3].map((b) => (
                            <span
                              key={b}
                              className={cn(
                                "w-1 rounded-full transition-colors",
                                b <= tierBars
                                  ? tier === "fast" ? "bg-success" : tier === "standard" ? "bg-gold" : "bg-muted-foreground"
                                  : "bg-border"
                              )}
                              style={{ height: `${b * 33}%` }}
                            />
                          ))}
                        </div>
                        <span className={cn("flex items-center gap-1 text-xs font-medium", tierColor)}>
                          <Clock className="size-3" /> {area.responseMin} min
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-gold font-medium opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                        Book <ArrowUpRight className="size-3" />
                      </span>
                    </div>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </Stagger>

        {filtered.length === 0 && (
          <Reveal className="mt-10 text-center">
            <p className="text-sm text-muted-foreground">
              No areas match &ldquo;{query}&rdquo;. We likely still cover it —{" "}
              <button onClick={() => openBookingWith({})} className="text-gold font-medium hover:underline">
                ask us
              </button>
              .
            </p>
          </Reveal>
        )}

        <Reveal delay={0.2} className="mt-14">
          <p className="text-center text-[11px] uppercase tracking-[0.22em] text-muted-foreground mb-4">
            Popular searches we rank for
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {SEO_COMBOS.map((combo) => (
              <span
                key={combo}
                className="px-3.5 py-1.5 rounded-full bg-card border border-border text-xs text-muted-foreground hover:text-midnight hover:border-midnight transition-colors cursor-default"
              >
                {combo}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
