"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/config/site";

/**
 * SEO page error boundary — scoped to /blog, /locations, /services, etc.
 * Renders a content-appropriate recovery UI (no WhatsApp CTA).
 */
export default function SeoError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("SEO page error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] grid place-items-center bg-soft px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-lg w-full"
      >
        <div className="size-14 rounded-2xl bg-destructive/10 border border-destructive/20 grid place-items-center mx-auto mb-5">
          <AlertTriangle className="size-7 text-destructive" />
        </div>
        <h1 className="font-display text-2xl font-medium">This page isn&apos;t available right now</h1>
        <p className="text-muted-foreground mt-2">
          We couldn&apos;t load this content. Please try again or return to the home page.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground mt-3 font-mono">Error ID: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={reset} className="rounded-full bg-midnight text-white h-12 px-7 gap-2">
            <RefreshCw className="size-4" /> Try Again
          </Button>
          <Link href={ROUTES.home}>
            <Button variant="outline" className="rounded-full border-border h-12 px-7 gap-2">
              <Home className="size-4" /> Home
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
