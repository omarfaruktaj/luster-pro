"use client";

/**
 * Global UI state for the Lustre platform.
 *
 * After the route refactor this store is intentionally lean: it only
 * holds transient UI state (which modal is open, the current theme) and
 * the authenticated user.  Page-level navigation is handled by the
 * App Router + the `useNav()` hook — no more client-side `view` state.
 */

import { create } from "zustand";
import type { SessionUser } from "@/lib/types";
import { getCurrentUser, logout as logoutService } from "@/services/auth";

type Theme = "dark" | "light";

/** Pre-fill data passed from the pricing engine or services section to the booking modal. */
export interface BookingPrefill {
  vehicle?: string;
  service?: string;
  addons?: string[];
  urgent?: boolean;
  area?: string;
}

interface AppState {
  /* ---- Overlays ---- */
  bookingOpen: boolean;
  quoteOpen: boolean;
  loginOpen: boolean;

  /* ---- Booking prefill (from pricing engine / services section) ---- */
  bookingPrefill: BookingPrefill | null;

  /* ---- Theme ---- */
  theme: Theme;

  /* ---- Auth ---- */
  user: SessionUser | null;
  userLoading: boolean;

  /* ---- Actions: overlays ---- */
  setBookingOpen: (b: boolean) => void;
  setQuoteOpen: (b: boolean) => void;
  setLoginOpen: (b: boolean) => void;
  openBookingWith: (prefill: BookingPrefill) => void;

  /* ---- Actions: theme ---- */
  toggleTheme: () => void;

  /* ---- Actions: auth ---- */
  setUser: (u: SessionUser | null) => void;
  setUserLoading: (b: boolean) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;

  /* ---- Actions: scroll (same-page only; cross-route scroll uses useNav) ---- */
  scrollTo: (id: string) => void;
}

export const useApp = create<AppState>((set, get) => ({
  bookingOpen: false,
  quoteOpen: false,
  loginOpen: false,
  bookingPrefill: null,
  theme: "light",
  user: null,
  userLoading: true,

  setBookingOpen: (b) => set({ bookingOpen: b, bookingPrefill: b ? get().bookingPrefill : null }),
  setQuoteOpen: (b) => set({ quoteOpen: b }),
  setLoginOpen: (b) => set({ loginOpen: b }),
  openBookingWith: (prefill) => set({ bookingPrefill: prefill, bookingOpen: true }),

  toggleTheme: () => {
    const next: Theme = get().theme === "dark" ? "light" : "dark";
    set({ theme: next });
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", next === "dark");
    }
  },

  setUser: (u) => set({ user: u }),
  setUserLoading: (b) => set({ userLoading: b }),

  refreshUser: async () => {
    try {
      const user = await getCurrentUser();
      set({ user, userLoading: false });
    } catch {
      set({ user: null, userLoading: false });
    }
  },

  logout: async () => {
    try {
      await logoutService();
    } finally {
      set({ user: null });
    }
  },

  /**
   * Scroll to a section element on the *current* page.
   * For cross-route navigation + scroll, use `useNav().goHomeAndScroll()`.
   */
  scrollTo: (id) => {
    if (typeof document !== "undefined") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  },
}));
