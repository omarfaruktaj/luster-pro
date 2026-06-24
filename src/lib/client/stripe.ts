/**
 * Client-side Stripe.js loader.
 *
 * Loads Stripe.js once and caches the promise. Returns null if no
 * publishable key is configured (dev/mock mode — server auto-confirms).
 *
 * @see skills/next-best-practices/bundling.md — dynamic imports
 */
import { loadStripe, type Stripe } from "@stripe/stripe-js";

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!key) {
      // Dev/mock mode — no client-side Stripe needed.
      stripePromise = Promise.resolve(null);
    } else {
      stripePromise = loadStripe(key);
    }
  }
  return stripePromise;
}

/**
 * Check whether client-side Stripe confirmation is available.
 * In dev/mock mode (no publishable key), the server auto-confirms.
 */
export function isStripeClientEnabled(): boolean {
  return !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
}
