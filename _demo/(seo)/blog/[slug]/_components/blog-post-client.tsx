"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, ChevronRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/lib/client/store";
import { Reveal } from "@/components/premium/reveal";
import { SocialShare } from "@/components/site/social-share";
import { ROUTES } from "@/config/site";

interface Props {
  title: string; excerpt: string; content: string; category: string;
  authorName: string; publishedAt: string; coverImage: string | null;
  slug: string; tags: string;
}

export function BlogPostClient({ title, excerpt, content, category, authorName, publishedAt, coverImage, slug, tags }: Props) {
  const { setBookingOpen } = useApp();
  const paragraphs = content.split("\n\n");

  // Calculate reading time: ~200 words per minute
  const wordCount = content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // Parse tags (stored as comma-separated string)
  const tagList = tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  // Build the canonical share URL from the slug
  const shareUrl = `https://lustre.ae/blog/${slug}`;

  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <section className="relative section-dark bg-hero-radial py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="container mx-auto px-4 max-w-3xl relative">
          <motion.nav initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-1.5 text-xs text-white/50 mb-6">
            <Link href={ROUTES.home} className="hover:text-gold">Home</Link>
            <ChevronRight className="size-3" />
            <Link href={ROUTES.blog} className="hover:text-gold">Blog</Link>
            <ChevronRight className="size-3" />
            <span className="text-gold truncate">{category}</span>
          </motion.nav>
          <Badge className="bg-gold/15 text-gold border-0 mb-4">{category}</Badge>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="font-display text-3xl lg:text-5xl font-medium text-white leading-tight">{title}</motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="mt-4 text-lg text-white/55">{excerpt}</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 flex items-center justify-between gap-3 text-sm text-white/50 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="size-9 rounded-full bg-gold/15 border border-gold/20 grid place-items-center text-gold font-medium text-xs">{authorName.charAt(0)}</span>
              <div>
                <p className="text-white/70">{authorName}</p>
                <p className="text-xs">{new Date(publishedAt).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" })} · {readingTime} min read</p>
              </div>
            </div>
            <SocialShare title={title} url={shareUrl} />
          </motion.div>
        </div>
      </section>

      {/* Cover image */}
      {coverImage && (
        <div className="container mx-auto px-4 max-w-3xl -mt-8 relative z-10">
          <div className="rounded-3xl overflow-hidden shadow-lift aspect-video">
            <Image src={coverImage} alt={title} fill priority sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
          </div>
        </div>
      )}

      {/* Content */}
      <article className="py-12 lg:py-16">
        <div className="container mx-auto px-4 max-w-3xl">
          <Reveal>
            <div className="space-y-5 text-foreground/80 leading-relaxed text-lg">
              {paragraphs.map((p, i) => (
                <motion.p key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}>
                  {p}
                </motion.p>
              ))}
            </div>
          </Reveal>

          {/* Tags */}
          {tagList.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {tagList.map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full bg-soft border border-border text-xs text-muted-foreground">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* CTA */}
          <Reveal delay={0.1}>
            <div className="mt-12 rounded-3xl bg-midnight text-white p-8 text-center relative overflow-hidden">
              <div className="absolute -top-16 -right-16 size-48 rounded-full bg-gold/10 blur-3xl" />
              <div className="relative">
                <h3 className="font-display text-2xl font-medium">Ready to book your service?</h3>
                <p className="text-white/55 mt-2">Professional car care at your doorstep in Dubai.</p>
                <Button onClick={() => setBookingOpen(true)} className="mt-5 rounded-full bg-gold-gradient text-midnight font-semibold h-12 px-7 gap-2">
                  Book Now — from AED 49
                </Button>
              </div>
            </div>
          </Reveal>

          {/* Back */}
          <div className="mt-8">
            <Link href={ROUTES.blog}>
              <Button variant="outline" className="rounded-full border-border gap-2"><ArrowLeft className="size-4" /> All articles</Button>
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
