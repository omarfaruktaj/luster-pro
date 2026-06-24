"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, ArrowRight, ChevronRight, Search, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { cn } from "@/lib/utils";

interface Post {
  id: string; slug: string; title: string; excerpt: string; category: string;
  tags: string; coverImage: string | null; authorName: string; publishedAt: string;
}

export function BlogListClient({ posts, categories }: { posts: Post[]; categories: string[] }) {
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    let result = cat === "All" ? posts : posts.filter((p) => p.category === cat);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q)
      );
    }
    return result;
  }, [posts, cat, query]);

  return (
    <div className="min-h-screen pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <Reveal>
          <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
            <Link href="/" className="hover:text-gold">Home</Link>
            <ChevronRight className="size-3" />
            <span className="text-gold">Blog</span>
          </nav>
          <span className="eyebrow">Lustre Blog</span>
          <h1 className="font-display text-4xl lg:text-5xl font-medium mt-4">Car care tips &amp; guides</h1>
          <p className="text-lg text-muted-foreground mt-3 max-w-xl">Expert advice on keeping your car showroom-fresh in Dubai's climate — from ceramic coating to interior care.</p>
        </Reveal>

        {/* Search bar */}
        <Reveal delay={0.05} className="mt-8 max-w-md relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles, tags, authors…"
            className="pl-10 pr-10 h-11 rounded-full border-border bg-card"
            aria-label="Search blog posts"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="size-4" />
            </button>
          )}
        </Reveal>

        {/* Category filter */}
        <Reveal delay={0.1} className="mt-4 flex flex-wrap gap-2">
          {["All", ...categories].map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={cn("px-4 py-2 rounded-full text-sm font-medium border transition-all min-h-[40px]", cat === c ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40")}>{c}</button>
          ))}
        </Reveal>

        {/* Results count */}
        {(query || cat !== "All") && (
          <p className="mt-6 text-sm text-muted-foreground">
            {filtered.length} article{filtered.length !== 1 ? "s" : ""} found
            {query && <> for &ldquo;{query}&rdquo;</>}
            {cat !== "All" && <> in {cat}</>}
          </p>
        )}

        {/* Posts */}
        {filtered.length === 0 ? (
          <div className="mt-12 text-center py-20">
            <p className="text-muted-foreground mb-4">No posts found. Try a different search or category.</p>
            <button onClick={() => { setQuery(""); setCat("All"); }} className="text-gold text-sm font-medium hover:underline">
              Clear all filters
            </button>
          </div>
        ) : (
          <Stagger className="mt-10 grid sm:grid-cols-2 gap-5" gap={0.07}>
            {filtered.map((p) => (
              <StaggerItem key={p.id}>
                <Link href={`/blog/${p.slug}`}>
                  <Card className="group rounded-3xl border-border overflow-hidden lift ring-gold-hover h-full">
                    <div className="relative h-44 overflow-hidden bg-midnight">
                      {p.coverImage && <Image src={p.coverImage} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover opacity-80 group-hover:scale-110 transition-transform duration-700" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/30 to-transparent" />
                      <Badge className="absolute top-3 left-3 bg-gold-gradient text-midnight border-0 text-[10px]">{p.category}</Badge>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                        <Calendar className="size-3" /> {new Date(p.publishedAt).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}
                        <span>·</span>
                        <span>{p.authorName}</span>
                      </div>
                      <h2 className="font-display text-lg font-medium group-hover:text-gold transition-colors">{p.title}</h2>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{p.excerpt}</p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm text-gold font-medium">Read more <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" /></span>
                    </div>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </div>
  );
}
