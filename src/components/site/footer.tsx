"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Droplets, Instagram, Facebook, Linkedin, Twitter,
  MessageCircle, ShieldCheck, Leaf, Award,
} from "lucide-react";
import { useNav } from "@/lib/client/navigation";
import { ROUTES, SOCIAL } from "@/config/site";

function useReviewCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/reviews?XTransformPort=3000&limit=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (typeof d?.total === "number") setCount(d.total); })
      .catch(() => {});
  }, []);
  return count;
}

const COLS = [
  { title: "Services", links: ["Express Wash", "Premium Wash", "Full Detailing", "Ceramic Coating", "Interior Deep Clean", "Engine Bay Clean"] },
  { title: "Company", links: ["About Us", "Reviews", "Gallery", "Blog", "Careers", "Partner Program", "Contact"] },
  { title: "Solutions", links: ["Customer Portal", "Fleet Solutions", "Subscriptions", "Gift Cards", "Corporate Accounts", "Refer & Earn"] },
  { title: "Areas", links: ["Dubai Marina", "Palm Jumeirah", "Downtown Dubai", "Business Bay", "JVC", "JLT", "Dubai Hills"] },
];

export function Footer() {
  const nav = useNav();
  const reviewCount = useReviewCount();
  // Use a fixed year to avoid hydration mismatch.
  const year = 2025;

  const handleLink = (l: string) => {
    if (l === "Customer Portal") return nav.goPortal();
    if (l === "Fleet Solutions") return nav.goHomeAndScroll("fleet");
    if (l === "Subscriptions") return nav.goHomeAndScroll("subscriptions");
    if (l === "Reviews") return nav.goHomeAndScroll("reviews");
    if (l === "Gallery") return nav.goHomeAndScroll("gallery");
    if (l === "Contact") return nav.goHomeAndScroll("contact");
    if (l === "Blog") { window.location.assign("/blog"); return; }
  };

  return (
    <footer className="mt-auto relative section-dark overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="container mx-auto px-4 relative py-16">
        {/* Trust badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-12 border-b border-white/10">
          <Badge icon={ShieldCheck} title="Insured & Vetted" sub="All detailers background-checked" />
          <Badge icon={Leaf} title="Eco-Friendly" sub="Waterless · 200L saved/wash" />
          <Badge icon={Award} title="4.9★ Rated" sub={reviewCount != null ? `${reviewCount.toLocaleString()} reviews` : "Customer reviews"} />
          <Badge icon={MessageCircle} title="24/7 Support" sub="WhatsApp · Phone · Email" />
        </div>

        <div className="grid lg:grid-cols-12 gap-10 py-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href={ROUTES.home} className="flex items-center gap-2.5 mb-4">
              <div className="size-10 rounded-xl bg-gold grid place-items-center">
                <Droplets className="size-5 text-midnight" fill="currentColor" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-2xl font-medium">Lustre</span>
                <span className="text-[9px] uppercase tracking-[0.22em] text-gold">Dubai · Car Care</span>
              </div>
            </Link>
            <p className="text-sm text-white/50 leading-relaxed max-w-sm">
              The most trusted premium mobile car wash & detailing service in Dubai.
              Doorstep service, eco-friendly products, showroom-grade results — booked in 60 seconds.
            </p>

            <div className="flex gap-2 mt-5">
              {([
                { Icon: Instagram, href: SOCIAL.instagram, label: "Instagram" },
                { Icon: Facebook, href: SOCIAL.facebook, label: "Facebook" },
                { Icon: Linkedin, href: SOCIAL.linkedin, label: "LinkedIn" },
                { Icon: Twitter, href: SOCIAL.twitter, label: "Twitter" },
              ] as const).map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener" aria-label={label} className="size-10 rounded-xl glass grid place-items-center hover:bg-gold/15 hover:text-gold transition-colors">
                  <Icon className="size-4 text-white" />
                </a>
              ))}
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium text-white mb-2">Get exclusive offers</p>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const email = (form.querySelector("input") as HTMLInputElement)?.value;
                if (!email) return;
                const btn = form.querySelector("button") as HTMLButtonElement;
                btn.textContent = "Subscribing…"; btn.disabled = true;
                try {
                  const res = await fetch("/api/newsletter?XTransformPort=3000", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, source: "footer" }) });
                  const data = await res.json();
                  if (res.ok) { btn.textContent = "✓ Subscribed"; form.reset(); setTimeout(() => { btn.textContent = "Join"; btn.disabled = false; }, 3000); }
                  else { btn.textContent = data.error || "Failed"; setTimeout(() => { btn.textContent = "Join"; btn.disabled = false; }, 2000); }
                } catch { btn.textContent = "Failed"; setTimeout(() => { btn.textContent = "Join"; btn.disabled = false; }, 2000); }
              }} className="flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  placeholder="Your email"
                  autoComplete="email"
                  aria-label="Email address for newsletter"
                  className="flex-1 rounded-full bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold min-h-[44px]"
                />
                <button type="submit" className="rounded-full bg-gold text-midnight font-semibold px-4 text-sm hover:opacity-90 min-h-[44px]">Join</button>
              </form>
            </div>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-8">
            {COLS.map((col) => (
              <div key={col.title}>
                <h4 className="font-medium text-sm text-white mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <button
                        onClick={() => handleLink(l)}
                        className="text-sm text-white/50 hover:text-gold transition-colors text-left"
                      >
                        {l}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>© {year} Lustre Mobile Car Wash LLC. All rights reserved. Registered in Dubai, UAE.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={ROUTES.privacy} className="hover:text-gold transition-colors">Privacy Policy</Link>
            <Link href={ROUTES.terms} className="hover:text-gold transition-colors">Terms of Service</Link>
            <Link href={ROUTES.refundPolicy} className="hover:text-gold transition-colors">Refund Policy</Link>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-gold" /> GDPR & UAE Data Compliant
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Badge({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="size-10 rounded-xl bg-gold/15 border border-gold/20 grid place-items-center shrink-0">
        <Icon className="size-5 text-gold" />
      </div>
      <div>
        <p className="text-sm font-medium text-white">{title}</p>
        <p className="text-[11px] text-white/50">{sub}</p>
      </div>
    </div>
  );
}
