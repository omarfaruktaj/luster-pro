"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, Check, X } from "lucide-react";
import { useConsent } from "@/lib/client/consent";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/site";

export function ConsentBanner() {
  const { show, accept, reject } = useConsent();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 inset-x-0 z-[55] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="container mx-auto">
            <div className="max-w-3xl mx-auto bg-card border border-border rounded-3xl shadow-lift p-5 flex flex-col sm:flex-row items-start gap-4">
              <div className="size-11 rounded-2xl bg-soft border border-border grid place-items-center shrink-0">
                <Cookie className="size-5 text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm">We value your privacy</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  We use cookies to enhance your experience, analyse traffic and power our marketing.
                  You can accept all, or reject non-essential cookies. Read our{" "}
                  <Link href={ROUTES.privacy} className="text-gold underline">Privacy Policy</Link>.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Button size="sm" onClick={() => accept({})} className="rounded-full bg-midnight text-white h-9 gap-1.5">
                    <Check className="size-3.5" /> Accept all
                  </Button>
                  <Button size="sm" variant="outline" onClick={reject} className="rounded-full h-9 gap-1.5">
                    <X className="size-3.5" /> Reject non-essential
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
