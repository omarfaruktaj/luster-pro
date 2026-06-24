"use client";

/**
 * Global Error Boundary
 *
 * Catches errors that occur in the root layout itself (where `error.tsx`
 * cannot reach). Must render its own `<html>` and `<body>` tags because
 * the root layout is bypassed when this boundary activates.
 *
 * @see skills/next-best-practices/error-handling.md — global-error.tsx
 */

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES, CONTACT } from "@/config/site";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, report to Sentry here.
    console.error("Global error (root layout):", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen grid place-items-center bg-soft px-4 antialiased">
        <div className="text-center max-w-md w-full">
          <div className="size-16 rounded-2xl bg-destructive/10 border border-destructive/20 grid place-items-center mx-auto mb-6">
            <AlertTriangle className="size-8 text-destructive" />
          </div>
          <h1 className="font-display text-2xl font-medium">Application error</h1>
          <p className="text-muted-foreground mt-2">
            A critical error occurred. Our team has been notified. Please try again.
          </p>
          {error.digest && (
            <p className="text-xs text-muted-foreground mt-3 font-mono">Error ID: {error.digest}</p>
          )}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={reset} className="rounded-full bg-midnight text-white h-12 px-7 gap-2">
              <RefreshCw className="size-4" /> Try Again
            </Button>
            <a href={ROUTES.home}>
              <Button variant="outline" className="rounded-full border-border h-12 px-7 gap-2">
                <Home className="size-4" /> Home
              </Button>
            </a>
          </div>
          <a
            href={CONTACT.whatsappUrl}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex items-center gap-1.5 text-sm text-success hover:text-success"
          >
            Need help? WhatsApp us
          </a>
        </div>
      </body>
    </html>
  );
}
