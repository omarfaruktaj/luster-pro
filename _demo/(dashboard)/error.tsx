"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Dashboard-level error boundary.
 * Scoped to /admin/* and /portal/* so operational errors render a clean
 * admin-styled recovery UI instead of the marketing-styled root error page.
 */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] grid place-items-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md w-full bg-background rounded-2xl border border-border shadow-premium p-8"
      >
        <div className="size-14 rounded-xl bg-destructive/10 border border-destructive/20 grid place-items-center mx-auto mb-5">
          <AlertTriangle className="size-7 text-destructive" />
        </div>
        <h1 className="font-display text-xl font-medium">Something went wrong</h1>
        <p className="text-sm text-muted-foreground mt-2">
          We couldn&apos;t load this section. Please try again, or contact support if the problem persists.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground mt-3 font-mono">Error ID: {error.digest}</p>
        )}
        <div className="mt-6 flex gap-3 justify-center">
          <Button onClick={reset} className="rounded-full bg-midnight text-white h-11 px-6 gap-2">
            <RefreshCw className="size-4" /> Try Again
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
