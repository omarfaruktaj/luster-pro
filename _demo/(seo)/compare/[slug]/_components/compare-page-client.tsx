"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, ChevronRight, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApp } from "@/lib/client/store";
import { Reveal } from "@/components/premium/reveal";
import { cn } from "@/lib/utils";
import type { ComparePage } from "@/lib/seo-extra";

export function ComparePageClient({ page, allPages }: { page: ComparePage; allPages: ComparePage[] }) {
  const { setBookingOpen } = useApp();
  const related = allPages.filter((p) => p.slug !== page.slug).slice(0, 4);

  return (
    <div className="min-h-screen pt-20">
      <section className="relative section-dark bg-hero-radial py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="container mx-auto px-4 max-w-4xl relative">
          <motion.nav initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-gold">Home</Link>
            <ChevronRight className="size-3" />
            <span className="text-white/70">Compare</span>
            <ChevronRight className="size-3" />
            <span className="text-gold truncate">{page.title.split(":")[0]}</span>
          </motion.nav>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="font-display text-3xl lg:text-5xl font-medium text-white leading-tight">{page.title}</motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="mt-5 text-lg text-white/55 max-w-2xl">{page.intro}</motion.p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Comparison table */}
          <Reveal>
            <Card className="rounded-3xl border-border overflow-hidden">
              <div className="grid grid-cols-3 bg-midnight text-white">
                <div className="p-4 text-sm font-medium text-white/60">Feature</div>
                <div className="p-4 text-sm font-medium text-center border-l border-white/10">{page.serviceA}</div>
                <div className="p-4 text-sm font-medium text-center border-l border-white/10">{page.serviceB}</div>
              </div>
              {page.rows.map((row, i) => (
                <div key={i} className={cn("grid grid-cols-3", i % 2 === 0 ? "bg-soft" : "bg-card")}>
                  <div className="p-4 text-sm font-medium">{row.feature}</div>
                  <div className="p-4 text-sm text-center text-foreground/80 border-l border-border">{row.a}</div>
                  <div className="p-4 text-sm text-center text-foreground/80 border-l border-border">{row.b}</div>
                </div>
              ))}
            </Card>
          </Reveal>

          {/* Verdict */}
          <Reveal delay={0.1}>
            <Card className="rounded-3xl bg-midnight text-white border-0 p-7 mt-6 relative overflow-hidden">
              <div className="absolute -top-16 -right-16 size-48 rounded-full bg-gold/10 blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-2 mb-3"><Check className="size-5 text-gold" /><h2 className="font-display text-xl font-medium">Our verdict</h2></div>
                <p className="text-white/70 leading-relaxed">{page.verdict}</p>
                <Button onClick={() => setBookingOpen(true)} className="mt-5 rounded-full bg-gold-gradient text-midnight font-semibold h-12 px-7 gap-2">
                  <Calendar className="size-4" /> Book now
                </Button>
              </div>
            </Card>
          </Reveal>

          {/* Related comparisons */}
          {related.length > 0 && (
            <Reveal delay={0.15}>
              <h2 className="font-display text-xl font-medium mt-12 mb-4">Related comparisons</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {related.map((r) => (
                  <Link key={r.slug} href={`/compare/${r.slug}`}>
                    <Card className="group rounded-2xl border-border p-4 lift hover:border-midnight/30 flex items-center gap-3">
                      <span className="text-sm font-medium flex-1">{r.title}</span>
                      <ArrowRight className="size-4 text-muted-foreground group-hover:text-gold group-hover:translate-x-1 transition-all" />
                    </Card>
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
