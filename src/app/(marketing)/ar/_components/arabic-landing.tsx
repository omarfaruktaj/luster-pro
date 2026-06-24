"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MessageCircle, Star, ShieldCheck, Sparkles, Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/client/store";
import { Magnetic } from "@/components/premium/magnetic";
import { ROUTES, CONTACT } from "@/config/site";

export function ArabicLanding() {
  const { setBookingOpen } = useApp();

  return (
    <main id="main-content" dir="rtl" lang="ar" className="min-h-screen pt-20 section-dark bg-hero-radial">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="container mx-auto px-4 relative py-20 lg:py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass text-xs font-medium mb-6"
        >
          <span className="flex size-2 rounded-full bg-success" />
          <span className="text-white/70">نخدم جميع أنحاء دبي</span>
          <span className="text-gold font-semibold">16 منطقة</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.05 }}
          className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium text-white leading-[1.1]"
        >
          غسيل سيارات متنقل فاخر
          <br />
          <span className="text-gold-gradient">وتفصيل في دبي</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-6 text-lg text-white/60 max-w-xl mx-auto leading-relaxed"
        >
          غسيل سيارات احترافي عند باب منزلك في جميع أنحاء دبي. خدمة صديقة للبيئة، جودة استثنائية، أسعار شفافة — احجز في أقل من 60 ثانية.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-8 flex flex-wrap gap-3 justify-center"
        >
          <Magnetic strength={0.3}>
            <Button size="lg" onClick={() => setBookingOpen(true)} className="h-13 px-7 rounded-full bg-gold-gradient text-midnight font-semibold hover:opacity-90 shadow-gold gap-2">
              <Calendar className="size-5" /> احجز الآن
            </Button>
          </Magnetic>
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener">
            <Button size="lg" variant="outline" className="h-13 px-6 rounded-full border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white backdrop-blur gap-2">
              <MessageCircle className="size-5" /> واتساب
            </Button>
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-2xl mx-auto"
        >
          {[
            { icon: Star, label: "تقييم جوجل", value: "4.9★", sub: "2,147 مراجعة" },
            { icon: Droplets, label: "سيارات تم غسلها", value: "127,840+", sub: "منذ 2021" },
            { icon: ShieldCheck, label: "متوسط الاستجابة", value: "38 دقيقة", sub: "في جميع أنحاء دبي" },
            { icon: Sparkles, label: "صديق للبيئة", value: "بدون ماء", sub: "يوفر 200 لتر" },
          ].map((s, i) => (
            <div key={i} className="glass rounded-2xl p-4 text-center">
              <s.icon className="size-5 text-gold mx-auto mb-2" />
              <p className="font-display text-xl font-medium text-white">{s.value}</p>
              <p className="text-[10px] text-white/50 mt-1">{s.label}</p>
              <p className="text-[9px] text-white/40">{s.sub}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10"
        >
          <Link href={ROUTES.home} className="text-sm text-gold hover:underline">
            English →
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
