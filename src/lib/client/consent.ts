"use client";

import { useCallback, useState } from "react";

/**
 * Ambient global Window augmentation for GTM dataLayer + GA4 gtag.
 * These third-party browser globals are injected at runtime by the
 * analytics scripts loaded via `next/script` (see analytics-head.tsx);
 * declaring them here removes the need for `as any` casts at call sites.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type Consent = {
  necessary: true;
  analytics: boolean;
  advertising: boolean;
  functional: boolean;
};

const KEY = "lustre_consent_v2";
const DEFAULT: Consent = { necessary: true, analytics: false, advertising: false, functional: false };

function read(): Consent | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

function write(c: Consent) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
}

export function useConsent() {
  // Initialise from localStorage synchronously so no effect setState is needed.
  const [consent, setConsent] = useState<Consent | null>(() => (typeof window === "undefined" ? null : read()));
  const [show, setShow] = useState(() => (typeof window === "undefined" ? false : !read()));

  const accept = useCallback((c: Partial<Consent>) => {
    const next: Consent = { ...DEFAULT, analytics: true, advertising: true, functional: true, ...c };
    write(next);
    setConsent(next);
    setShow(false);
    // Google Consent Mode v2 update
    pushConsent(next);
    pushEvent("consent_update", { analytics: next.analytics, advertising: next.advertising });
  }, []);

  const reject = useCallback(() => {
    const next: Consent = { ...DEFAULT };
    write(next);
    setConsent(next);
    setShow(false);
    pushConsent(next);
  }, []);

  return { consent, show, accept, reject };
}

/** Push Google Consent Mode v2 signals to dataLayer. */
function pushConsent(c: Consent) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    "consent_ad_storage": c.advertising ? "granted" : "denied",
    "consent_analytics_storage": c.analytics ? "granted" : "denied",
    "consent_ad_user_data": c.advertising ? "granted" : "denied",
    "consent_ad_personalization": c.advertising ? "granted" : "denied",
  });
}

/** Generic event push to the GTM data layer. */
export function pushEvent(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

/** Capture UTM/gclid/fbclid/ttclid from the landing URL into session storage for attribution. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  const params = url.searchParams;
  const attribution: Record<string, string> = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "ttclid", "msclkid", "li_fat_id"].forEach((k) => {
    const v = params.get(k);
    if (v) attribution[k] = v;
  });
  if (Object.keys(attribution).length) {
    try { sessionStorage.setItem("lustre_attribution", JSON.stringify(attribution)); } catch {}
  }
}

export function getAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(sessionStorage.getItem("lustre_attribution") || "{}"); } catch { return {}; }
}
