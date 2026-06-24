"use client";

import { motion } from "framer-motion";
import { Check, Crown, Sparkles, Star, Zap, ArrowRight } from "lucide-react";
import { PLANS } from "@/lib/data";
import { useApp } from "@/lib/client/store";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "./services";
import { Reveal } from "@/components/premium/reveal";
import { cn } from "@/lib/utils";

const PLAN_ICON: Record<string, React.ElementType> = { silver: Star, gold: Crown, platinum: Sparkles };

export function Subscriptions() {
  const { setBookingOpen } = useApp();

  return (
    <section id="subscriptions" className="relative py-28 lg:py-40">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Subscription Plans"
          title="Wash more, spend less with monthly plans"
          subtitle="Recurring billing, auto-renewal, pause anytime. Members save up to 38% and enjoy priority scheduling, free add-ons and exclusive perks."
        />

        <div className="mt-16 grid lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
          {PLANS.map((plan, i) => {
            const Icon = PLAN_ICON[plan.slug] ?? Star;
            const popular = plan.popular;
            return (
              <Reveal key={plan.slug} delay={i * 0.08} className={cn(popular && "lg:-mt-4 lg:mb-4")}>
                <Card
                  className={cn(
                    "relative h-full rounded-[2rem] p-8 overflow-hidden transition-all border",
                    popular
                      ? "bg-midnight text-white border-0 shadow-lift"
                      : "border-border lift ring-gold-hover"
                  )}
                >
                  {popular && (
                    <>
                      <div className="absolute top-0 inset-x-0 h-1 bg-gold-gradient" />
                      <div className="absolute -top-20 -right-20 size-56 rounded-full bg-gold/10 blur-3xl" />
                    </>
                  )}
                  <div className="relative">
                    {popular && (
                      <span className="absolute -top-1 right-0 px-3 py-1 rounded-full bg-gold-gradient text-midnight text-[10px] font-bold uppercase tracking-wider">
                        Best Value
                      </span>
                    )}

                    <div className="flex items-center gap-3 mb-6">
                      <div className={cn("size-12 rounded-2xl grid place-items-center bg-gradient-to-br", plan.accent)}>
                        <Icon className="size-6 text-midnight" />
                      </div>
                      <div>
                        <h3 className="font-display text-2xl font-medium">{plan.name}</h3>
                        <p className={cn("text-xs font-medium", popular ? "text-gold" : "text-gold")}>{plan.saving}</p>
                      </div>
                    </div>

                    <div className="flex items-end gap-1.5 mb-1">
                      <span className="font-display text-5xl font-medium text-gold-gradient">{plan.price}</span>
                      <span className={cn("mb-2.5", popular ? "text-white/50" : "text-muted-foreground")}>AED / mo</span>
                    </div>
                    <p className={cn("text-sm mb-7", popular ? "text-white/60" : "text-muted-foreground")}>{plan.washes}</p>

                    <Button
                      onClick={() => setBookingOpen(true)}
                      className={cn(
                        "w-full h-12 rounded-full font-semibold gap-2",
                        popular
                          ? "bg-gold-gradient text-midnight hover:opacity-90"
                          : "bg-midnight text-white hover:bg-midnight-2"
                      )}
                    >
                      Choose {plan.name} <ArrowRight className="size-4" />
                    </Button>

                    <ul className="mt-7 space-y-3">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm">
                          <span className="mt-0.5 size-5 rounded-full bg-gold/15 grid place-items-center shrink-0">
                            <Check className="size-3 text-gold" />
                          </span>
                          <span className={popular ? "text-white/85" : "text-foreground/85"}>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><Zap className="size-4 text-gold" /> Pause anytime</span>
            <span className="flex items-center gap-2"><Check className="size-4 text-gold" /> No lock-in contracts</span>
            <span className="flex items-center gap-2"><Crown className="size-4 text-gold" /> Upgrade or downgrade freely</span>
            <span className="flex items-center gap-2"><Star className="size-4 text-gold" /> Washes roll over 30 days</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
