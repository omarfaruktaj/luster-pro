"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, BadgeCheck, ChevronLeft, ChevronRight, Sparkles, Video } from "lucide-react";
import { REVIEWS } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "./services";
import { Reveal } from "@/components/premium/reveal";
import { BeforeAfter } from "@/components/premium/before-after";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DbReview {
  id: string;
  authorName: string;
  authorRole: string | null;
  rating: number;
  comment: string;
  area: string | null;
  createdAt?: string;
}

// Display shape — matches the static ReviewDef so the carousel + grid render
// correctly whether the data came from the DB or the static fallback.
interface DisplayReview {
  id?: string;
  name: string;
  role: string;
  area: string;
  rating: number;
  text: string;
  vehicle?: string;
  avatar: string;
  date?: string;
}

/** Map a DB review into the display shape the carousel expects. */
function mapDbReview(r: DbReview): DisplayReview {
  const initials = r.authorName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const dateStr = r.createdAt
    ? new Date(r.createdAt).toLocaleDateString("en", { month: "short", day: "numeric" })
    : "";
  return {
    id: r.id,
    name: r.authorName,
    role: r.authorRole || "Customer",
    area: r.area || "Dubai",
    rating: r.rating,
    text: r.comment,
    avatar: initials,
    date: dateStr,
  };
}

export function Reviews() {
  const [active, setActive] = useState(0);
  // Fetch real approved reviews from the DB; fall back to the static
  // marketing catalogue while loading (or if the API is unavailable).
  const [reviews, setReviews] = useState<DisplayReview[]>(REVIEWS as unknown as DisplayReview[]);
  const [totalReviews, setTotalReviews] = useState<number | null>(null);
  const [dbAvgRating, setDbAvgRating] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/reviews?XTransformPort=3000&limit=8")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.reviews?.length) return;
        setReviews(data.reviews.map(mapDbReview));
        if (typeof data.total === "number") setTotalReviews(data.total);
        if (typeof data.averageRating === "number") setDbAvgRating(data.averageRating);
      })
      .catch(() => { /* keep fallback */ });
    return () => { cancelled = true; };
  }, []);

  const next = () => setActive((a) => (a + 1) % reviews.length);
  const prev = () => setActive((a) => (a - 1 + reviews.length) % reviews.length);
  const r = reviews[active] as DisplayReview;
  const avgRating = reviews.length ? reviews.reduce((s, x) => s + x.rating, 0) / reviews.length : 0;

  return (
    <section id="reviews" className="relative py-28 lg:py-40">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Social Proof"
          title="Dubai's most-loved mobile car wash"
          subtitle="Real customers, real results — here's what drivers across Dubai say about Lustre."
        />

        {/* Google rating banner — derived from the loaded reviews */}
        <Reveal className="mt-12 max-w-2xl mx-auto">
          <Card className="rounded-3xl border-border p-6 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="size-12 rounded-full bg-card border border-border grid place-items-center font-bold text-2xl">
                <span className="text-[#4285F4]">G</span>
              </div>
              <div>
                <p className="font-medium">Customer Reviews</p>
                <div className="flex items-center gap-1 mt-0.5">
                  {[...Array(5)].map((_, i) => <Star key={i} className="size-4 text-gold" fill="currentColor" />)}
                  <span className="ml-1.5 text-sm font-bold">{(dbAvgRating ?? avgRating).toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">/ 5</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-medium">{(totalReviews ?? reviews.length).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">verified reviews</p>
            </div>
          </Card>
        </Reveal>

        {/* Featured review carousel */}
        <Reveal delay={0.1} className="mt-8 max-w-4xl mx-auto">
          <Card className="rounded-[2rem] bg-midnight text-white border-0 p-8 lg:p-12 relative overflow-hidden">
            <div className="absolute -top-20 -right-20 size-64 rounded-full bg-gold/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between mb-6">
                <Quote className="size-10 text-gold/40" />
                <div className="flex gap-2">
                  <button onClick={prev} aria-label="Previous review" className="size-10 rounded-full glass grid place-items-center hover:bg-white/15 transition-colors">
                    <ChevronLeft className="size-5" />
                  </button>
                  <button onClick={next} aria-label="Next review" className="size-10 rounded-full glass grid place-items-center hover:bg-white/15 transition-colors">
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="flex gap-1 mb-4">
                    {[...Array(r.rating)].map((_, j) => <Star key={j} className="size-5 text-gold" fill="currentColor" />)}
                  </div>
                  <p className="font-display text-xl lg:text-2xl font-light leading-relaxed text-white/90">
                    "{r.text}"
                  </p>
                  <div className="mt-7 flex items-center gap-3">
                    <div className="size-12 rounded-full bg-gold-gradient text-midnight grid place-items-center font-bold">
                      {r.avatar}
                    </div>
                    <div>
                      <p className="font-medium flex items-center gap-1.5">
                        {r.name} <BadgeCheck className="size-4 text-gold" />
                      </p>
                      <p className="text-xs text-white/50">
                        {r.role}{r.area ? ` · ${r.area}` : ""}{r.vehicle ? ` · ${r.vehicle}` : ""}
                      </p>
                    </div>
                    <span className="ml-auto text-xs text-white/40">{r.date}</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center gap-1.5 mt-8" role="tablist" aria-label="Review pagination">
                {reviews.map((rv, i) => (
                  <button
                    key={i}
                    onClick={() => setActive(i)}
                    aria-label={`Go to review ${i + 1}: ${rv.name}`}
                    aria-selected={i === active}
                    role="tab"
                    className={cn("rounded-full transition-all min-h-[24px] min-w-[24px] flex items-center justify-center", i === active ? "w-8 h-2 bg-gold" : "w-2 h-2 bg-white/25 hover:bg-white/40")}
                  />
                ))}
              </div>
            </div>
          </Card>
        </Reveal>

        {/* Before / After + Video testimonial */}
        <div className="mt-8 grid lg:grid-cols-2 gap-5 max-w-4xl mx-auto">
          <Reveal>
            <Card className="rounded-[2rem] border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="size-4 text-gold" />
                <h3 className="font-medium">Before / After · live comparison</h3>
              </div>
              <BeforeAfter
                before="/images/gallery-1.jpg"
                after="/images/gallery-3.jpg"
                beforeLabel="Before"
                afterLabel="After"
                className="aspect-[4/3]"
              />
              <p className="text-xs text-muted-foreground mt-3 text-center">Drag the handle to compare</p>
            </Card>
          </Reveal>

          <Reveal delay={0.08}>
            <Card className="rounded-[2rem] border-border p-6 h-full flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <Video className="size-4 text-gold" />
                <h3 className="font-medium">Video testimonial</h3>
              </div>
              <div className="relative rounded-3xl overflow-hidden bg-midnight aspect-video flex-1 grid place-items-center group cursor-pointer">
                <Image src="/images/service-detail.jpg" alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover opacity-60 group-hover:opacity-70 transition-opacity" />
                <div className="relative size-16 rounded-full bg-gold-gradient grid place-items-center shadow-gold group-hover:scale-110 transition-transform">
                  <span className="ml-1 size-0 border-y-8 border-y-transparent border-l-[14px] border-l-midnight" />
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white font-medium">"Best car wash in Dubai, hands down."</p>
                  <p className="text-xs text-white/60 mt-0.5">— Layla O., Influencer · JVC</p>
                </div>
              </div>
            </Card>
          </Reveal>
        </div>

        {/* Compact review grid */}
        <div className="mt-10 columns-1 md:columns-2 lg:columns-3 gap-5 [column-fill:_balance]">
          {reviews.slice(0, 6).map((rv, i) => (
            <Reveal key={rv.name} delay={(i % 3) * 0.05} className="mb-5 break-inside-avoid">
              <Card className="rounded-3xl border-border p-6 lift ring-gold-hover">
                <Quote className="size-6 text-gold/30 mb-3" />
                <div className="flex gap-0.5 mb-3">
                  {[...Array(rv.rating)].map((_, j) => <Star key={j} className="size-3.5 text-gold" fill="currentColor" />)}
                </div>
                <p className="text-sm leading-relaxed text-foreground/80">"{rv.text}"</p>
                <div className="mt-4 pt-4 border-t border-border flex items-center gap-3">
                  <div className="size-9 rounded-full bg-midnight text-white grid place-items-center font-medium text-xs">
                    {rv.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium flex items-center gap-1">{rv.name} <BadgeCheck className="size-3 text-gold" /></p>
                    <p className="text-[11px] text-muted-foreground truncate">{rv.role} · {rv.area}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">{rv.date}</span>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
