"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Calendar, Calculator, MessageCircle, Phone, MapPin, FileText, Home, Sparkles, ArrowRight, X, Clock, Tag } from "lucide-react";
import { useApp } from "@/lib/client/store";
import { useNav } from "@/lib/client/navigation";
import { SERVICES, AREAS } from "@/lib/data";
import { cn } from "@/lib/utils";
import { CONTACT } from "@/config/site";

interface SearchItem {
  id: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  action: () => void;
  category: string;
}

export function CommandPalette() {
  const { setBookingOpen, setQuoteOpen } = useApp();
  const nav = useNav();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut: Cmd+K / Ctrl+K + global open function
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    // Allow navbar button to open via global function
    (window as any).openCommandPalette = () => setOpen(true);
    return () => {
      window.removeEventListener("keydown", handler);
      delete (window as any).openCommandPalette;
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setActive(0);
    }
  }, [open]);

  const items: SearchItem[] = [
    { id: "book", label: "Book a service", desc: "Start the booking flow", icon: Calendar, action: () => { setBookingOpen(true); setOpen(false); }, category: "Actions" },
    { id: "quote", label: "Get instant quote", desc: "Calculate your price", icon: Calculator, action: () => { setQuoteOpen(true); setOpen(false); }, category: "Actions" },
    { id: "whatsapp", label: "Contact via WhatsApp", desc: "Chat with our team", icon: MessageCircle, action: () => { window.open(CONTACT.whatsappUrl, "_blank"); setOpen(false); }, category: "Actions" },
    { id: "call", label: "Call us", desc: CONTACT.phoneDisplay, icon: Phone, action: () => { window.location.href = `tel:${CONTACT.phone}`; setOpen(false); }, category: "Actions" },
    { id: "portal", label: "Customer portal", desc: "View your bookings & rewards", icon: Home, action: () => { nav.goPortal(); setOpen(false); }, category: "Account" },
    { id: "admin", label: "Admin console", desc: "Operations dashboard", icon: Home, action: () => { nav.goAdmin(); setOpen(false); }, category: "Account" },
    // Services
    ...SERVICES.map((s) => ({
      id: `svc-${s.slug}`, label: s.name, desc: `From AED ${s.basePrice} · ${s.durationMin} min`, icon: Sparkles,
      action: () => { setBookingOpen(true); setOpen(false); }, category: "Services",
    })),
    // Areas
    ...AREAS.slice(0, 8).map((a) => ({
      id: `area-${a.slug}`, label: `${a.name}`, desc: `${a.short} · ${a.responseMin} min response`, icon: MapPin,
      action: () => { nav.goHomeAndScroll("areas"); setOpen(false); }, category: "Areas",
    })),
    // Page sections
    { id: "pricing", label: "Pricing", desc: "Smart pricing engine", icon: Tag, action: () => { nav.goHomeAndScroll("pricing"); setOpen(false); }, category: "Navigate" },
    { id: "subscriptions", label: "Subscription plans", desc: "Save up to 38%", icon: Tag, action: () => { nav.goHomeAndScroll("subscriptions"); setOpen(false); }, category: "Navigate" },
    { id: "fleet", label: "Fleet solutions", desc: "Corporate & fleet washing", icon: Tag, action: () => { nav.goHomeAndScroll("fleet"); setOpen(false); }, category: "Navigate" },
    { id: "reviews", label: "Reviews", desc: "4.9★ from 2,147 customers", icon: Tag, action: () => { nav.goHomeAndScroll("reviews"); setOpen(false); }, category: "Navigate" },
    { id: "faq", label: "FAQ", desc: "Common questions", icon: FileText, action: () => { nav.goHomeAndScroll("faq"); setOpen(false); }, category: "Navigate" },
    { id: "blog", label: "Blog", desc: "Car care tips & guides", icon: FileText, action: () => { nav.push("/blog"); setOpen(false); }, category: "Navigate" },
  ];

  const filtered = query
    ? items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()) || i.desc.toLowerCase().includes(query.toLowerCase()))
    : items;

  const grouped = filtered.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {} as Record<string, SearchItem[]>);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter" && filtered[active]) { filtered[active].action(); }
  };

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-midnight/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-3xl shadow-lift border border-border overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
              <Search className="size-5 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search services, areas, actions…"
                className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
              />
              <kbd className="px-2 py-0.5 rounded-md bg-soft border border-border text-[10px] text-muted-foreground font-mono">ESC</kbd>
              <button onClick={() => setOpen(false)} className="size-7 rounded-lg hover:bg-secondary grid place-items-center"><X className="size-4" /></button>
            </div>

            {/* Results */}
            <div className="max-h-[50vh] overflow-y-auto nice-scroll p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">No results for "{query}"</div>
              ) : (
                Object.entries(grouped).map(([category, catItems]) => (
                  <div key={category} className="mb-2">
                    <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{category}</p>
                    {catItems.map((item) => {
                      flatIndex++;
                      const idx = flatIndex;
                      return (
                        <button
                          key={item.id}
                          onClick={item.action}
                          onMouseEnter={() => setActive(idx)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors",
                            active === idx ? "bg-midnight text-white" : "hover:bg-secondary"
                          )}
                        >
                          <item.icon className={cn("size-4 shrink-0", active === idx ? "text-gold" : "text-muted-foreground")} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.label}</p>
                            <p className={cn("text-xs truncate", active === idx ? "text-white/60" : "text-muted-foreground")}>{item.desc}</p>
                          </div>
                          {active === idx && <ArrowRight className="size-4 text-gold shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-2.5 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-soft border border-border font-mono">↑↓</kbd> Navigate</span>
                <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-soft border border-border font-mono">↵</kbd> Select</span>
              </div>
              <span className="flex items-center gap-1"><Clock className="size-3" /> Powered by Lustre</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
