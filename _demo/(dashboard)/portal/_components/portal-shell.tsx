"use client";

import { useState } from "react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loading } from "@/components/premium/states";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ShieldCheck, Plus, Menu } from "lucide-react";
import { PORTAL_NAV } from "./constants";
import { PortalSidebar } from "./portal-sidebar";
import { ROUTES } from "@/config/site";
import { usePathname } from "next/navigation";

/**
 * Portal shell — wraps every /portal/* route.
 *
 * Layout:
 *  - Desktop (lg+): sticky sidebar + main content grid
 *  - Mobile: sidebar collapses into a Sheet (slide-in drawer) triggered
 *    by a hamburger button in the page header
 */
export function PortalShell({ children }: { children: React.ReactNode }) {
  const { user, userLoading, setBookingOpen, setLoginOpen } = useApp();
  const nav = useNav();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Derive the page title from the current route
  const activeEntry = PORTAL_NAV.find((n) => {
    const href = n.slug ? `${ROUTES.portal}/${n.slug}` : ROUTES.portal;
    return pathname === href;
  });
  const pageTitle = activeEntry?.label ?? "Dashboard";

  if (userLoading) {
    return (
      <div className="min-h-screen pt-24 grid place-items-center bg-soft">
        <Loading label="Loading your dashboard…" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-soft grid place-items-center px-4">
        <Card className="rounded-[2rem] border-border p-10 text-center max-w-md w-full">
          <div className="size-16 rounded-2xl bg-midnight grid place-items-center mx-auto mb-5">
            <ShieldCheck className="size-8 text-gold" />
          </div>
          <h2 className="font-display text-2xl font-medium">Sign in to view your portal</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Access your bookings, vehicles, subscription, rewards and support tickets.
          </p>
          <Button
            onClick={() => setLoginOpen(true)}
            className="mt-6 rounded-full bg-midnight text-white h-12 px-7 gap-2"
          >
            <ShieldCheck className="size-4" /> Sign In / Register
          </Button>
          <button
            onClick={() => nav.goHome()}
            className="mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to site
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-soft">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-[250px_1fr] gap-6">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block lg:sticky lg:top-24 h-fit">
            <PortalSidebar />
          </aside>

          {/* Main */}
          <main id="main-content" className="min-w-0">
            <div className="flex items-center justify-between mb-6 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* Mobile sidebar trigger */}
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden shrink-0"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open navigation menu"
                >
                  <Menu className="size-5" />
                </Button>
                <div className="min-w-0">
                  <h1 className="font-display text-2xl lg:text-3xl font-medium truncate">{pageTitle}</h1>
                  <p className="text-sm text-muted-foreground hidden sm:block">
                    Welcome back, {user.name?.split(" ")[0] || "there"} 👋
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setBookingOpen(true)}
                className="bg-midnight text-white font-medium gap-2 rounded-full shrink-0"
              >
                <Plus className="size-4" /> <span className="hidden sm:inline">New Booking</span>
                <span className="sm:hidden">Book</span>
              </Button>
            </div>
            {children}
          </main>
        </div>
      </div>

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-[280px] p-0 overflow-y-auto">
          <SheetTitle className="sr-only">Portal navigation</SheetTitle>
          <PortalSidebar onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
