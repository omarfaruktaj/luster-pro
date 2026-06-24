"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/premium/reveal";
import { ROUTES } from "@/config/site";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main id="main-content" className="min-h-screen pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-3xl">
        <Reveal>
          <div className="size-14 rounded-2xl bg-soft border border-border grid place-items-center mb-5">
            <ShieldCheck className="size-7 text-gold" />
          </div>
          <h1 className="font-display text-4xl font-medium">{title}</h1>
          <p className="text-sm text-muted-foreground mt-2">Last updated: {updated}</p>
          <div className="mt-10 prose prose-slate max-w-none text-foreground/80 leading-relaxed space-y-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-medium [&_h2]:mt-8 [&_h2]:text-foreground [&_p]:text-muted-foreground [&_li]:text-muted-foreground [&_a]:text-gold [&_a]:underline">
            {children}
          </div>
          <div className="mt-12 pt-8 border-t border-border">
            <Link href={ROUTES.home}>
              <Button variant="outline" className="rounded-full">← Back to site</Button>
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
