"use client";

/**
 * Navigation hook — the router-based replacement for the old `setView`
 * store action.
 *
 * Before the refactor the app used a single `/` route with a client-side
 * `view` state ("site" | "portal" | "admin") toggled via Zustand.  Now
 * each view is a real route (`/`, `/portal`, `/admin`) and this hook
 * provides clean, typed helpers to move between them.
 *
 * Usage:
 *   const nav = useNav();
 *   nav.goHome();
 *   nav.goPortal();
 *   nav.goHomeAndScroll("pricing");  // navigate home, then scroll
 *   nav.isHome  // boolean
 */

import { useCallback, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ROUTES } from "@/config/site";

const SCROLL_TARGET_KEY = "__lustre_scroll_target";

export function useNav() {
  const router = useRouter();
  const pathname = usePathname();

  const isHome = pathname === ROUTES.home;
  const isPortal = pathname === ROUTES.portal;
  const isAdmin = pathname === ROUTES.admin;

  const goHome = useCallback(() => {
    if (pathname !== ROUTES.home) router.push(ROUTES.home);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, [router, pathname]);

  const goPortal = useCallback(() => {
    router.push(ROUTES.portal);
  }, [router]);

  const goAdmin = useCallback(() => {
    router.push(ROUTES.admin);
  }, [router]);

  /** Generic native navigation to any path (thin pass-through to router.push). */
  const push = useCallback(
    (path: string) => {
      router.push(path);
    },
    [router],
  );

  /**
   * Navigate to the home page and then scroll to a section by id.
   * If already on the home page, scrolls immediately.
   * Otherwise, stashes the target id so the home page can scroll to it
   * after it mounts (see `useScrollTarget` below).
   */
  const goHomeAndScroll = useCallback(
    (sectionId: string) => {
      if (pathname === ROUTES.home) {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        sessionStorage.setItem(SCROLL_TARGET_KEY, sectionId);
        router.push(ROUTES.home);
      }
    },
    [router, pathname],
  );

  return { isHome, isPortal, isAdmin, goHome, goPortal, goAdmin, push, goHomeAndScroll };
}

/**
 * Call this hook from the home page to consume any pending scroll target
 * that was stashed by `goHomeAndScroll` before a navigation.
 */
export function useScrollTarget() {
  useEffect(() => {
    const target = sessionStorage.getItem(SCROLL_TARGET_KEY);
    if (target) {
      sessionStorage.removeItem(SCROLL_TARGET_KEY);
      // Allow the page to paint before scrolling.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
        });
      });
    }
  }, []);
}
