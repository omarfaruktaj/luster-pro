"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, MessageCircle, Calculator, X, Sparkles } from "lucide-react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/premium/magnetic";
import { CONTACT } from "@/config/site";

export function StickyCta() {
  const { setBookingOpen, setQuoteOpen } = useApp();
  const nav = useNav();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!nav.isHome) return null;

  return (
    <>
      {/* Desktop sticky */}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-5 inset-x-0 z-40 hidden md:block pointer-events-none"
          >
            <div className="container mx-auto px-4 flex justify-center">
              <div className="glass-light rounded-full p-2 pl-5 flex items-center gap-4 shadow-lift pointer-events-auto border border-border">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="size-4 text-gold" />
                  <div>
                    <p className="text-sm font-medium leading-none">Ready to book?</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Same-day · from AED 49</p>
                  </div>
                </div>
                <div className="h-6 w-px bg-border" />
                {/* <Button variant="ghost" size="sm" onClick={() => setQuoteOpen(true)} className="rounded-full gap-1.5 text-muted-foreground">
                  <Calculator className="size-4" /> Quote
                </Button> */}
                <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                  <Button variant="ghost" size="sm" className="rounded-full gap-1.5 text-success hover:text-success">
                    <MessageCircle className="size-4" /> WhatsApp
                  </Button>
                </a>
                <Magnetic strength={0.3}>
                  <Button size="sm" onClick={() => setBookingOpen(true)} className="rounded-full bg-midnight text-white font-medium hover:bg-midnight-2 gap-1.5">
                    <Calendar className="size-4" /> Book Now
                  </Button>
                </Magnetic>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile sticky bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden">
        <div className="glass-light border-t border-border px-3 py-2.5 flex items-center gap-2 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener" className="flex-1">
            <Button variant="outline" size="sm" className="w-full gap-2 border-success/40 text-success h-11 rounded-full">
              <MessageCircle className="size-4" /> WhatsApp
            </Button>
          </a>
          <Button
            size="sm"
            onClick={() => setBookingOpen(true)}
            className="flex-[1.4] bg-midnight text-white font-semibold h-11 rounded-full gap-2"
          >
            <Calendar className="size-4" /> Book Service
          </Button>
        </div>
      </div>
    </>
  );
}

export function ExitPopup() {
  const { setBookingOpen } = useApp();
  const [show, setShow] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (seen) return;
    const handler = (e: MouseEvent) => {
      if (e.clientY <= 0 && !seen) { setShow(true); setSeen(true); }
    };
    const timeout = setTimeout(() => {
      document.addEventListener("mouseout", handler);
    }, 8000);
    return () => { clearTimeout(timeout); document.removeEventListener("mouseout", handler); };
  }, [seen]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] grid place-items-center p-4 bg-midnight/70 backdrop-blur-md"
          onClick={() => setShow(false)}
        >
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 20 }}
            transition={{ ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-background rounded-[2rem] p-8 max-w-md w-full relative shadow-lift"
          >
            <button onClick={() => setShow(false)} aria-label="Close popup" className="absolute top-4 right-4 size-9 rounded-full bg-soft grid place-items-center hover:bg-secondary">
              <X className="size-4" />
            </button>

            <div className="text-center">
              <span className="inline-block px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-bold uppercase tracking-wider mb-5">
                Wait — 15% off!
              </span>
              <h3 className="font-display text-2xl font-medium mb-2">First wash on us… almost</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Use code <span className="font-mono font-bold text-midnight">LUSTRE15</span> for 15% off your first booking.
                Don't leave without the showroom shine your car deserves.
              </p>

              <div className="rounded-2xl bg-soft border border-border p-5 mb-5">
                <p className="text-xs text-muted-foreground">Your exclusive offer</p>
                <p className="font-display text-4xl font-medium text-gold-gradient">15% OFF</p>
                <p className="text-xs text-muted-foreground mt-1">Valid for next 15 minutes only</p>
              </div>

              <Magnetic strength={0.2}>
                <Button
                  onClick={() => { setShow(false); setBookingOpen(true); }}
                  className="w-full rounded-full bg-midnight text-white font-semibold h-12 hover:bg-midnight-2"
                >
                  Claim & Book Now
                </Button>
              </Magnetic>
              <button onClick={() => setShow(false)} className="mt-3 text-xs text-muted-foreground hover:text-foreground">
                No thanks, I'll pay full price
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
