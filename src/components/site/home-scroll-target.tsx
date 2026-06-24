"use client";

/**
 * Tiny client component that runs the `useScrollTarget` hook on the home
 * page so that cross-route "scroll to section" navigation works.
 *
 * Example: a user on `/blog` clicks "Pricing" in the navbar → the
 * `useNav().goHomeAndScroll("pricing")` helper stashes the target and
 * navigates to `/`; this component then scrolls to `#pricing` once the
 * home page has mounted.
 */

import { useScrollTarget } from "@/lib/client/navigation";

export function HomeScrollTarget() {
  useScrollTarget();
  return null;
}
