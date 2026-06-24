"use client";

/**
 * GlobalOverlays — bundles every modal / widget that should persist
 * across route navigations into a single client component mounted once
 * in the root layout.
 *
 * Performance: heavy modals (booking engine, chatbot, command palette)
 * are lazy-loaded with next/dynamic + ssr:false so their JS only ships
 * when first needed, not on every route's initial paint.
 */

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/lib/client/store";
import { ConsentBanner } from "@/components/site/consent-banner";
import { StickyCta, ExitPopup } from "@/components/site/sticky-cta";

// Lazy-load heavy modals — their JS (framer-motion, Radix Dialog, etc.)
// only downloads when first opened, not on every page load.
const BookingEngine = dynamic(
  () => import("@/components/site/booking-engine").then((m) => ({ default: m.BookingEngine })),
  { ssr: false, loading: () => null }
);
const QuoteModal = dynamic(
  () => import("@/components/site/quote-modal").then((m) => ({ default: m.QuoteModal })),
  { ssr: false, loading: () => null }
);
const AuthModal = dynamic(
  () => import("@/components/site/auth-modal").then((m) => ({ default: m.AuthModal })),
  { ssr: false, loading: () => null }
);
const CommandPalette = dynamic(
  () => import("@/components/site/command-palette").then((m) => ({ default: m.CommandPalette })),
  { ssr: false, loading: () => null }
);
const AiChatbot = dynamic(
  () => import("@/components/site/ai-chatbot").then((m) => ({ default: m.AiChatbot })),
  { ssr: false, loading: () => null }
);

export function GlobalOverlays() {
  const refreshUser = useApp((s) => s.refreshUser);

  // Hydrate the session once on app load.
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <>
      <StickyCta />
      <ExitPopup />
      <AiChatbot />
      <BookingEngine />
      <QuoteModal />
      <AuthModal />
      <ConsentBanner />
      <CommandPalette />
    </>
  );
}
