"use client";

import { motion } from "framer-motion";
import { Spinner } from "@/components/ui/spinner";

/** Loading skeleton for SEO content pages (blog, locations, services, etc.). */
export default function SeoLoading() {
  return (
    <div className="min-h-[60vh] grid place-items-center bg-soft">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center gap-3 text-muted-foreground"
      >
        <Spinner className="size-7 text-gold" />
        <p className="text-sm">Loading…</p>
      </motion.div>
    </div>
  );
}
