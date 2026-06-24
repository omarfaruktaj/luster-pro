"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, ChevronRight, ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/client/store";
import { Reveal } from "@/components/premium/reveal";
import type { QuestionPage } from "@/lib/seo-extra";

export function QuestionPageClient({ page, allPages }: { page: QuestionPage; allPages: QuestionPage[] }) {
  const { setBookingOpen } = useApp();
  const related = allPages.filter((p) => p.slug !== page.slug && p.category === page.category).slice(0, 4);

  return (
    <div className="min-h-screen pt-20">
      <section className="relative section-dark bg-hero-radial py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <motion.nav initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs text-white/50 mb-6">
            <Link href="/" className="hover:text-gold">Home</Link>
            <ChevronRight className="size-3" />
            <span className="text-white/70">Questions</span>
            <ChevronRight className="size-3" />
            <span className="text-gold truncate">{page.shortTitle}</span>
          </motion.nav>
          <Badge className="bg-gold/15 text-gold border-0 mb-4">{page.category}</Badge>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="font-display text-3xl lg:text-4xl font-medium text-white leading-tight">{page.question}</motion.h1>
        </div>
      </section>

      <article className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <Reveal>
            <Card className="rounded-3xl border-border p-7">
              <div className="flex items-start gap-3 mb-4">
                <div className="size-10 rounded-xl bg-gold/15 border border-gold/20 grid place-items-center shrink-0"><HelpCircle className="size-5 text-gold" /></div>
                <p className="text-lg leading-relaxed text-foreground/90">{page.answer}</p>
              </div>
              <div className="mt-6 pt-6 border-t border-border">
                <Button onClick={() => setBookingOpen(true)} className="rounded-full bg-midnight text-white h-12 px-7 gap-2">
                  <Calendar className="size-4" /> Book this service
                </Button>
              </div>
            </Card>
          </Reveal>

          {related.length > 0 && (
            <Reveal delay={0.1}>
              <h2 className="font-display text-xl font-medium mt-12 mb-4">Related questions</h2>
              <div className="space-y-2">
                {related.map((r) => (
                  <Link key={r.slug} href={`/questions/${r.slug}`}>
                    <Card className="group rounded-2xl border-border p-4 lift hover:border-midnight/30 flex items-center gap-3">
                      <HelpCircle className="size-5 text-gold shrink-0" />
                      <span className="text-sm font-medium flex-1">{r.question}</span>
                      <ArrowRight className="size-4 text-muted-foreground group-hover:text-gold group-hover:translate-x-1 transition-all" />
                    </Card>
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </article>
    </div>
  );
}
