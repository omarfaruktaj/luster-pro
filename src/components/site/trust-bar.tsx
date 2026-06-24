"use client";

import { CORPORATE_CLIENTS } from "@/lib/data";
import { ShieldCheck, Star, Users, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/premium/reveal";

export function TrustBar() {
  return (
    <section className="relative py-16 border-y border-border bg-soft">
      <div className="container mx-auto px-4">
        <Reveal className="text-center mb-9">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Trusted by Dubai's most discerning drivers &amp; fleets
          </p>
        </Reveal>

        {/* Marquee */}
        <div className="relative overflow-hidden mask-fade">
          <div className="flex gap-14 animate-marquee w-max items-center">
            {[...CORPORATE_CLIENTS, ...CORPORATE_CLIENTS].map((c, i) => (
              <div key={i} className="flex items-center gap-2.5 shrink-0 opacity-50 hover:opacity-100 transition-opacity">
                <div className="size-9 rounded-lg bg-midnight grid place-items-center">
                  <span className="font-display font-medium text-gold text-base">{c.name.charAt(0)}</span>
                </div>
                <span className="font-display text-xl font-medium text-foreground whitespace-nowrap">{c.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          <BadgeItem icon={Star} value="4.9/5" label="2,147 Google reviews" />
          <BadgeItem icon={Users} value="127,840+" label="Cars serviced" />
          <BadgeItem icon={TrendingUp} value="99.2%" label="On-time rate" />
          <BadgeItem icon={ShieldCheck} value="100%" label="Insured & vetted" />
        </div>
      </div>
    </section>
  );
}

function BadgeItem({ icon: Icon, value, label }: { icon: React.ElementType; value: string; label: string }) {
  return (
    <div className="bg-background p-6 flex items-center gap-4">
      <Icon className="size-6 text-gold shrink-0" />
      <div>
        <p className="font-display text-2xl font-medium tracking-tight">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </div>
  );
}
