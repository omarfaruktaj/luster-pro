"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Calendar, Calculator, MessageCircle, Star, MapPin, Clock, ArrowRight, ShieldCheck, Sparkles, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client/store";
import { TRUST_STATS } from "@/lib/data";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/premium/magnetic";
import { CONTACT } from "@/config/site";
import Image from "next/image";

const headline = ["Premium", "Mobile", "Car Wash"];

// Tiny base64 blur placeholder for the LCP hero image — prevents CLS + improves LCP.
const heroBlur =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwA3+AAA/9k=";

export function Hero() {
  const { setBookingOpen, setQuoteOpen, scrollTo } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  // Subtle parallax: bg drifts down slightly, content fades/rises as you scroll past
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={sectionRef} className="relative min-h-[100svh] flex items-center pt-28 pb-20 overflow-hidden section-dark bg-hero-radial">
      {/* Cinematic background image with parallax */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <Image
          src="/images/hero-car.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={heroBlur}
          className="object-cover opacity-35"
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/60 via-midnight/40 to-midnight" />
        <div className="absolute inset-0 bg-grid opacity-[0.35]" />
      </motion.div>

      {/* Glow orbs */}
      <div className="absolute top-1/4 -left-32 size-80 rounded-full bg-gold/10 blur-3xl animate-floaty" />
      <div className="absolute bottom-0 right-0 size-[28rem] rounded-full bg-info/5 blur-3xl" />

      <motion.div className="container mx-auto px-4 relative z-10" style={{ y: contentY, opacity: contentOpacity }}>
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-7"
            >
              <span className="flex size-2 rounded-full bg-success pulse-ring" />
              <span className="text-white/70">Now servicing</span>
              <span className="text-gold font-semibold">16 Dubai areas</span>
              <span className="text-white/40">·</span>
              <span className="text-white/70">7am–11pm</span>
            </motion.div>

            {/* Animated headline reveal */}
            <h1 className="font-display h-hero text-white">
              {headline.map((word, i) => (
                <span key={word} className="inline-block overflow-hidden align-bottom mr-[0.25em]">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
              <span className="inline-block overflow-hidden align-bottom">
                <motion.span
                  className="inline-block text-gold-gradient"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + headline.length * 0.12, ease: [0.22, 1, 0.36, 1] }}
                >
                  & Detailing
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-7 text-lg lg:text-xl text-white/60 max-w-xl leading-relaxed"
            >
              Professional car cleaning at your doorstep across Dubai. Eco-friendly,
              showroom-grade results — booked in under 60 seconds.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.68 }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Magnetic strength={0.3}>
                <Button
                  size="lg"
                  onClick={() => setBookingOpen(true)}
                  className="h-13 px-7 text-base rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2"
                >
                  <Calendar className="size-5" /> Book Service
                </Button>
              </Magnetic>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setQuoteOpen(true)}
                className="h-13 px-7 text-base rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2"
              >
                <Calculator className="size-5" /> Get Instant Quote
              </Button>
              <Button
                size="lg"
                variant="ghost"
                asChild
                className="h-13 px-5 text-base rounded-full text-success hover:text-success hover:bg-success/10 gap-2"
              >
                <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
                  <MessageCircle className="size-5" /> WhatsApp
                </a>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.85 }}
              className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-white/50"
            >
              <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-gold" /> Eco-friendly waterless</span>
              <span className="flex items-center gap-2"><Sparkles className="size-4 text-gold" /> Same-day available</span>
              <span className="flex items-center gap-2">
                <Star className="size-4 text-gold" fill="currentColor" /> 4.9 / 5 · 2,147 reviews
              </span>
            </motion.div>
          </div>

          {/* Right — floating glass booking widget */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="glass-strong rounded-[2rem] p-6 shadow-2xl shadow-black/40">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">Live coverage</p>
                    <p className="font-display text-xl font-medium text-white mt-1">Dubai-wide service</p>
                  </div>
                  <div className="size-10 rounded-xl bg-success/15 border border-success/20 grid place-items-center">
                    <MapPin className="size-5 text-success" />
                  </div>
                </div>

                {/* Map */}
                <div className="relative h-44 rounded-2xl overflow-hidden bg-midnight-2 border border-white/5">
                  <div className="absolute inset-0 bg-dots opacity-50" />
                  {[
                    { t: "18%", l: "28%" }, { t: "38%", l: "54%" }, { t: "62%", l: "38%" },
                    { t: "28%", l: "72%" }, { t: "54%", l: "22%" }, { t: "70%", l: "66%" },
                  ].map((p, i) => (
                    <motion.span
                      key={i}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.9 + i * 0.1, type: "spring" }}
                      className="absolute size-2.5 rounded-full bg-gold"
                      style={{ top: p.t, left: p.l }}
                    >
                      <span className="absolute inset-0 rounded-full bg-gold animate-ping opacity-40" />
                    </motion.span>
                  ))}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px]">
                    <span className="px-2 py-1 rounded-md glass text-gold font-medium">6 crews live</span>
                    <span className="px-2 py-1 rounded-md glass text-white/60 flex items-center gap-1">
                      <Clock className="size-3" /> ~38 min away
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setBookingOpen(true)}
                  className="mt-4 w-full rounded-2xl p-4 bg-gold/10 border border-gold/20 hover:bg-gold/15 transition-colors text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">Start from AED 49</p>
                      <p className="text-xs text-white/50">Express Wash · 25 min</p>
                    </div>
                    <ArrowRight className="size-4 text-gold group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              </div>

              {/* Floating chips */}
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 }}
                className="absolute -top-5 -right-3 glass rounded-2xl px-4 py-3 shadow-xl"
              >
                <div className="flex items-center gap-2">
                  {[...Array(5)].map((_, i) => <Star key={i} className="size-3.5 text-gold" fill="currentColor" />)}
                  <span className="text-sm font-bold text-white">4.9</span>
                </div>
                <p className="text-[10px] text-white/50 mt-0.5">2,147 Google reviews</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.1 }}
                className="absolute -bottom-5 -left-3 glass rounded-2xl px-4 py-3 shadow-xl"
              >
                <p className="text-[10px] text-white/50">Cars serviced</p>
                <p className="font-display text-lg font-semibold text-gold">127,840+</p>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Trust stats */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1 }}
          className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10"
        >
          {TRUST_STATS.map((s) => <LiveStat key={s.label} {...s} />)}
        </motion.div>
      </motion.div>

      <button
        onClick={() => scrollTo("services")}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/40 hover:text-gold transition-colors hidden lg:block"
        aria-label="Scroll down"
      >
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
          <ChevronDown className="size-6" />
        </motion.div>
      </button>
    </section>
  );
}

function LiveStat({ label, value, sub }: { label: string; value: string; sub: string }) {
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (label === "Live bookings") {
      let n = 312;
      const t = setInterval(() => {
        n += Math.floor(Math.random() * 3) - 1;
        setDisplay(String(Math.max(290, n)));
      }, 3500);
      return () => clearInterval(t);
    }
  }, [label]);

  return (
    <div className="bg-midnight/40 backdrop-blur p-5 lg:p-6">
      <p className="text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</p>
      <p className="font-display text-2xl lg:text-3xl font-medium mt-1.5 text-white">{display}</p>
      <p className="text-xs text-white/40 mt-1">{sub}</p>
    </div>
  );
}
