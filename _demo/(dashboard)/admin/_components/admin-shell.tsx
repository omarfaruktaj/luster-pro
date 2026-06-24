"use client";

import { useState } from "react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loading } from "@/components/premium/states";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ShieldCheck, Lock, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "./constants";
import { AdminSidebar } from "./admin-sidebar";
import { ROUTES } from "@/config/site";

/**
 * Admin shell — wraps every /admin/* route.
 *
 * Layout:
 *  - Desktop (lg+): sticky sidebar + main content grid
 *  - Mobile: sidebar collapses into a Sheet (slide-in drawer) triggered
 *    by a hamburger button in the page header
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, userLoading } = useApp();
  const nav = useNav();
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Derive the page title from the current route
  const activeEntry = ADMIN_NAV.find((n) => {
    const href = n.slug ? `${ROUTES.admin}/${n.slug}` : ROUTES.admin;
    return pathname === href;
  });
  const pageTitle = activeEntry?.label ?? "Admin Console";

  if (userLoading) {
    return (
      <div className="min-h-screen pt-24 grid place-items-center bg-soft">
        <Loading label="Loading admin console…" />
      </div>
    );
  }

  // Admin gate
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="min-h-screen pt-24 pb-20 bg-soft grid place-items-center px-4">
        <Card className="rounded-[2rem] border-border p-10 text-center max-w-md w-full">
          <div className="size-16 rounded-2xl bg-midnight grid place-items-center mx-auto mb-5">
            <Lock className="size-8 text-gold" />
          </div>
          <h2 className="font-display text-2xl font-medium">Admin access required</h2>
          <p className="text-sm text-muted-foreground mt-2">
            Sign in with an admin account to access the operations console.
          </p>
          <Button
            onClick={() => useApp.getState().setLoginOpen(true)}
            className="mt-6 rounded-full bg-midnight text-white h-12 px-7 gap-2"
          >
            <ShieldCheck className="size-4" /> Sign in as Admin
          </Button>
          <p className="text-xs text-muted-foreground mt-3">Demo: admin@lustre.ae / admin123</p>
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
            <AdminSidebar />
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
                  <p className="text-sm text-muted-foreground hidden sm:block">Operations control center · live data</p>
                </div>
              </div>
            </div>
            {children}
          </main>
        </div>
      </div>

      {/* Mobile sidebar drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-[280px] p-0 overflow-y-auto">
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <AdminSidebar onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
