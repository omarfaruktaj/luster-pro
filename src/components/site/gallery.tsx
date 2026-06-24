"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Camera, ArrowRight, Maximize2 } from "lucide-react";
import { GALLERY } from "@/lib/data";
import { useApp } from "@/lib/client/store";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "./services";
import { Button } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/premium/reveal";
import { Lightbox, useLightbox } from "@/components/premium/lightbox";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Detailing", "Protection", "Interior", "Premium", "Commercial"];

export function Gallery() {
  const { setBookingOpen } = useApp();
  const [filter, setFilter] = useState("All");
  const lb = useLightbox(GALLERY.length);

  const items = filter === "All" ? GALLERY : GALLERY.filter((g) => g.category === filter);

  return (
    <section id="gallery" className="relative py-28 lg:py-40 bg-soft">
      <div className="container mx-auto px-4">
        <SectionHeader
          eyebrow="Gallery"
          title="The Lustre difference, in pictures"
          subtitle="Showroom-grade transformations across luxury, family and fleet vehicles. Tap any image to explore."
        />

        {/* Filters */}
        <Reveal className="mt-10 flex flex-wrap justify-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium border transition-all",
                filter === f ? "bg-midnight text-white border-midnight" : "border-border hover:border-midnight/40"
              )}
            >
              {f}
            </button>
          ))}
        </Reveal>

        {/* Masonry */}
        <Stagger className="mt-10 grid grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-[200px] lg:auto-rows-[260px]" gap={0.05}>
          {items.map((item, i) => (
            <StaggerItem
              key={item.title}
              className={cn(
                i === 0 && "col-span-2 row-span-2",
                i === 3 && "lg:col-span-2"
              )}
            >
              <button
                onClick={() => lb.openAt(i)}
                className="group relative w-full h-full rounded-3xl overflow-hidden text-left"
              >
                <div className={cn("absolute inset-0 bg-gradient-to-br", item.gradient)} />
                <Image
                  src={`/images/gallery-${(i % 3) + 1}.jpg`}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                <div className="absolute inset-0 flex flex-col justify-end p-5">
                  <span className="self-start px-2.5 py-1 rounded-full glass text-[10px] font-semibold uppercase tracking-wider text-gold mb-2">
                    {item.tag}
                  </span>
                  <h3 className="font-display text-lg lg:text-xl font-medium text-white">{item.title}</h3>
                  <p className="text-xs text-white/70">{item.category}</p>
                </div>
                <div className="absolute top-4 right-4 size-9 rounded-full glass grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="size-4 text-white" />
                </div>
              </button>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-10 text-center">
          <Button
            onClick={() => setBookingOpen(true)}
            variant="outline"
            className="rounded-full border-midnight hover:bg-midnight hover:text-white h-12 px-7 gap-2"
          >
            Transform your vehicle <ArrowRight className="size-4" />
          </Button>
        </Reveal>
      </div>

      <Lightbox
        open={lb.open}
        index={lb.index}
        onClose={lb.close}
        onNav={lb.nav}
        items={items.map((g) => ({
          title: g.title,
          subtitle: `${g.category} · ${g.tag}`,
          media: (
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3]">
              <div className={cn("absolute inset-0 bg-gradient-to-br", g.gradient)} />
              <Image src={`/images/gallery-${(lb.index % 3) + 1}.jpg`} alt={g.title} fill sizes="(max-width: 768px) 100vw, 80vw" className="object-cover" />
            </div>
          ),
        }))}
      />
    </section>
  );
}
