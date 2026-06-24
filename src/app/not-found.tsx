"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Home, Search, Calendar, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { ROUTES, CONTACT } from "@/config/site";

export default function NotFound() {
  const { setBookingOpen } = useApp();
  const nav = useNav();
  return (
    <div className="min-h-screen grid place-items-center bg-soft px-4 pt-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md w-full"
      >
        <div className="relative mb-8">
          <p className="font-display text-[8rem] sm:text-[10rem] font-medium leading-none text-gold-gradient">404</p>
          <div className="absolute inset-0 grid place-items-center">
            <div className="size-20 rounded-full bg-white/60 backdrop-blur grid place-items-center">
              <Search className="size-8 text-midnight" />
            </div>
          </div>
        </div>
        <h1 className="font-display text-2xl font-medium">This page drove off</h1>
        <p className="text-muted-foreground mt-2">
          The page you're looking for doesn't exist or has been moved. Let's get you back on the road.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={ROUTES.home}>
            <Button className="rounded-full bg-midnight text-white h-12 px-7 gap-2">
              <Home className="size-4" /> Back to Home
            </Button>
          </Link>
          <Button onClick={() => setBookingOpen(true)} variant="outline" className="rounded-full border-midnight hover:bg-midnight hover:text-white h-12 px-7 gap-2">
            <Calendar className="size-4" /> Book a Wash
          </Button>
        </div>
        <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1.5 text-sm text-success hover:text-success">
          <MessageCircle className="size-4" /> Or WhatsApp us
        </a>

        {/* Popular pages */}
        <div className="mt-12 pt-8 border-t border-border">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Popular pages</p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: "Services", id: "services" },
              { label: "Pricing", id: "pricing" },
              { label: "Areas", id: "areas" },
              { label: "Reviews", id: "reviews" },
              { label: "FAQ", id: "faq" },
            ].map((l) => (
              <button
                key={l.label}
                onClick={() => nav.goHomeAndScroll(l.id)}
                className="px-3.5 py-1.5 rounded-full bg-card border border-border text-sm text-muted-foreground hover:text-midnight hover:border-midnight transition-colors"
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
