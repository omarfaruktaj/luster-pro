"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, MessageCircle, Droplets, LayoutDashboard, ShieldCheck,
  Home, Sun, Moon, ArrowRight, LogOut, User as UserIcon, Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { cn } from "@/lib/utils";
import { Magnetic } from "@/components/premium/magnetic";
import { toast } from "sonner";
import { NAV_LINKS, ROUTES, CONTACT } from "@/config/site";

export function Navbar() {
  const { setBookingOpen, theme, toggleTheme, user, setUser, setLoginOpen } = useApp();
  const nav = useNav();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout?XTransformPort=3000", { method: "POST" });
      if (!res.ok) {
        toast.error("Sign out failed — please try again.");
        return;
      }
    } catch {
      toast.error("Network error during sign out.");
      return;
    }
    setUser(null);
    setMenuOpen(false);
    nav.goHome();
    toast.success("Signed out");
  };

  const goPortal = () => {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    nav.goPortal();
  };

  const goAdmin = () => {
    if (user?.role === "ADMIN") nav.goAdmin();
    else setLoginOpen(true);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 transition-all duration-500 pt-3">
      <div className="container mx-auto px-4">
        <div
          className={cn(
            "relative z-50 flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between gap-3 rounded-full px-4 lg:px-5 h-16 transition-all duration-500 border",
            scrolled
              ? "bg-background/80 backdrop-blur-xl border-border shadow-premium text-foreground/70 hover:text-foreground"
              : "bg-transparent border-transparent text-muted dark:text-muted-foreground/70 hover:text-muted-foreground",
          )}
        >
          {/* Left — Logo */}
          <Link href={ROUTES.home} className="flex items-center gap-2.5 group justify-self-start">
            <div className="relative">
              <div className="size-9 rounded-xl bg-midnight grid place-items-center transition-transform group-hover:scale-105">
                <Droplets className="size-4.5 text-gold" fill="currentColor" />
              </div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-medium tracking-tight">Lustre</span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">Dubai · Car Care</span>
            </div>
          </Link>

          {/* Center — Desktop nav (no absolute positioning → no overlap) */}
          <nav className="hidden lg:flex items-center gap-0.5 justify-self-center">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => nav.goHomeAndScroll(link.id)}
                className="px-3 py-2 text-sm font-medium  transition-colors rounded-full hover:bg-secondary/60"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right — Actions */}
          <div className="flex items-center gap-2 justify-self-end">
            {/* Search trigger — opens command palette via Cmd+K */}
            <button
              onClick={() => { (window as any).openCommandPalette?.(); }}
              className="hidden xl:flex items-center gap-2 h-9 px-3 rounded-full border border-border bg-secondary/50 text-xs text-muted-foreground hover:border-midnight/30 transition-colors"
              aria-label="Search (Cmd+K)"
            >
              <Search className="size-3.5" />
              <span>Search…</span>
              <kbd className="px-1.5 py-0.5 rounded bg-background border border-border text-[9px] font-mono">⌘K</kbd>
            </button>

            {/* <div className="hidden md:flex items-center gap-0.5 p-0.5 rounded-full bg-secondary/70 border border-border">
              <SwitchBtn active={nav.isHome} onClick={nav.goHome} icon={Home} label="Site" />
              <SwitchBtn active={nav.isPortal} onClick={goPortal} icon={LayoutDashboard} label="Portal" />
              <SwitchBtn active={nav.isAdmin} onClick={goAdmin} icon={ShieldCheck} label="Admin" />
            </div> */}

            <button
              onClick={toggleTheme}
              className="hidden md:grid size-9 place-items-center rounded-full border border-border hover:bg-secondary transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            {/* Account */}
            {/* {user ? (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full border border-border hover:bg-secondary transition-colors"
                >
                  <span className="size-7 rounded-full bg-midnight text-gold grid place-items-center text-xs font-medium">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                  <span className="text-xs font-medium max-w-[90px] truncate">{user.name?.split(" ")[0] || user.email}</span>
                </button>
                <AnimatePresence>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="absolute right-0 mt-2 w-56 bg-popover border border-border rounded-2xl shadow-lift p-1.5 z-50"
                      >
                        <div className="px-3 py-2.5 border-b border-border mb-1">
                          <p className="text-sm font-medium truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          {user.role === "ADMIN" && <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-gold/15 text-gold text-[9px] font-bold uppercase">Admin</span>}
                        </div>
                        <button
                          onClick={() => { setMenuOpen(false); if (user.role === "ADMIN") nav.goAdmin(); else nav.goPortal(); }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-sm"
                        >
                          <LayoutDashboard className="size-4" /> My dashboard
                        </button>
                        <button onClick={logout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary text-sm text-destructive">
                          <LogOut className="size-4" /> Sign out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => setLoginOpen(true)} className="rounded-full gap-2 hidden md:flex">
                <UserIcon className="size-4" /> Sign In
              </Button>
            )} */}

            <Button variant="ghost" size="sm" asChild className="rounded-full gap-2 hidden xl:flex">
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                <MessageCircle className="size-4" />
                WhatsApp
              </a>
            </Button>

            <Magnetic strength={0.4}>
              <Button
                onClick={() => setBookingOpen(true)}
                size="sm"
                className="rounded-full bg-midnight text-white font-medium hover:bg-midnight-2 shadow-premium gap-1.5 hidden sm:flex"
              >
                Book Service <ArrowRight className="size-3.5" />
              </Button>
            </Magnetic>

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="lg:hidden grid size-9 place-items-center rounded-full border text-muted-foreground border-border min-w-[44px] min-h-[44px]"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu — full-screen sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-40 bg-background/95 backdrop-blur-xl pt-24 px-6 pb-8 overflow-y-auto"
          >
            <div className="flex flex-col gap-1 max-w-sm mx-auto">
              {NAV_LINKS.map((link, i) => (
                <motion.button
                  key={link.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  onClick={() => { nav.goHomeAndScroll(link.id); setMobileOpen(false); }}
                  className="flex items-center justify-between w-full text-left px-5 py-4 rounded-2xl hover:bg-secondary font-display text-2xl font-medium text-foreground"
                >
                  {link.label}
                  <ArrowRight className="size-5 text-muted-foreground" />
                </motion.button>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="max-w-sm mx-auto mt-8 flex flex-col gap-3"
            >
              {/* <div className="grid grid-cols-3 gap-2">
                <Button variant={nav.isHome ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => { nav.goHome(); setMobileOpen(false); }}>Site</Button>
                <Button variant={nav.isPortal ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => { goPortal(); setMobileOpen(false); }}>Portal</Button>
                <Button variant={nav.isAdmin ? "default" : "outline"} size="sm" className="rounded-full" onClick={() => { goAdmin(); setMobileOpen(false); }}>Admin</Button>
              </div> */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full flex-1 gap-2"
                  onClick={() => { toggleTheme(); }}
                >
                  {theme === "dark" ? <><Sun className="size-4" /> Light</> : <><Moon className="size-4" /> Dark</>}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full flex-1 gap-2"
                  asChild
                >
                  <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                    <MessageCircle className="size-4" /> WhatsApp
                  </a>
                </Button>
              </div>
              <Button
                onClick={() => { setBookingOpen(true); setMobileOpen(false); }}
                className="w-full mt-2 rounded-full bg-midnight text-white font-medium h-12 hover:bg-midnight-2"
              >
                Book Service Now <ArrowRight className="size-4" />
              </Button>
              {/* {!user && (
                <Button
                  variant="outline"
                  onClick={() => { setLoginOpen(true); setMobileOpen(false); }}
                  className="w-full rounded-full h-12 gap-2"
                >
                  <UserIcon className="size-4" /> Sign In
                </Button>
              )} */}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function SwitchBtn({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: React.ElementType; label: string; }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
        active ? "bg-midnight text-white shadow-sm" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}
