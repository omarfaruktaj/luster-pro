"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, HelpCircle, MessageCircle, Plus, Minus } from "lucide-react";
import { FAQS } from "@/lib/data";
import { SectionHeader } from "./services";
import { Card } from "@/components/ui/card";
import { useApp } from "@/lib/client/store";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/premium/reveal";
import { cn } from "@/lib/utils";
import { CONTACT } from "@/config/site";

const CATEGORIES = ["All", ...Array.from(new Set(FAQS.map((f) => f.category)))];

export function Faq() {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<string | null>("How do I book a car wash?");
  const { setBookingOpen } = useApp();

  const filtered = useMemo(() => (cat === "All" ? FAQS : FAQS.filter((f) => f.category === cat)), [cat]);

  const allOpen = filtered.length > 0 && filtered.every((f) => open === f.q);

  const toggleAll = () => {
    if (allOpen) {
      setOpen(null);
    } else {
      // Open the first; others can be expanded individually.
      setOpen(filtered[0]?.q ?? null);
    }
  };

  return (
    <section id="faq" className="relative py-28 lg:py-40">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="FAQ"
          title="Everything you need to know"
          subtitle="Answers to the most common questions. Still curious? Our AI assistant or team is one tap away."
        />

        {/* Category filter + expand toggle */}
        <Reveal className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <div className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-all",
                  cat === c ? "bg-midnight text-white border-midnight shadow-premium" : "border-border bg-card hover:border-midnight/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 max-w-3xl mx-auto flex flex-col gap-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((f, idx) => {
              const isOpen = open === f.q;
              return (
                <motion.div
                  key={f.q}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: idx * 0 }}
                >
                  <Card
                    className={cn(
                      "rounded-2xl border overflow-hidden py-0 transition-colors duration-300 bg-card",
                      isOpen ? "border-gold/40 shadow-premium" : "border-border hover:border-midnight/20"
                    )}
                  >
                    <button
                      onClick={() => setOpen(isOpen ? null : f.q)}
                      className="w-full flex items-center justify-between gap-4 p-5 text-left group"
                      aria-expanded={isOpen}
                    >
                      <span className="flex items-center gap-3.5">
                        <span
                          className={cn(
                            "size-9 rounded-xl grid place-items-center shrink-0 transition-all duration-300",
                            isOpen ? "bg-gold text-midnight" : "bg-secondary text-gold group-hover:bg-gold/20"
                          )}
                        >
                          <HelpCircle className="size-4.5" />
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{f.category}</span>
                          <span className="font-medium leading-snug">{f.q}</span>
                        </span>
                      </span>
                      <span
                        className={cn(
                          "size-8 rounded-full grid place-items-center shrink-0 transition-all duration-300 border",
                          isOpen
                            ? "bg-midnight text-white border-midnight rotate-180"
                            : "border-border text-muted-foreground group-hover:border-midnight/30 group-hover:text-foreground"
                        )}
                      >
                        <ChevronDown className="size-4" />
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pl-[3.85rem] flex items-start gap-3">
                            <span className="hidden sm:block w-0.5 self-stretch bg-gradient-to-b from-gold/50 to-transparent rounded-full shrink-0 mt-1" />
                            <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <Reveal className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => setBookingOpen(true)} className="rounded-full bg-midnight text-white hover:bg-midnight-2 h-12 px-7">
              Book your wash
            </Button>
            <Button
              variant="outline"
              asChild
              className="rounded-full h-12 px-7 gap-2 border-border"
            >
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                <MessageCircle className="size-4" /> Chat on WhatsApp
              </a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
