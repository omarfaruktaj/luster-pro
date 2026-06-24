"use client";

import { useState, ReactNode, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface LightboxProps {
  open: boolean;
  index: number;
  items: { title: string; subtitle?: string; media: ReactNode }[];
  onClose: () => void;
  onNav: (i: number) => void;
}

export function Lightbox({ open, index, items, onClose, onNav }: LightboxProps) {
  const next = () => onNav((index + 1) % items.length);
  const prev = () => onNav((index - 1 + items.length) % items.length);
  const item = items[index];

  // Close on Escape + arrow-key navigation (keyboard accessible)
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, index, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Image lightbox"
          className="fixed inset-0 z-[70] bg-midnight/90 backdrop-blur-md grid place-items-center p-4"
          onClick={onClose}
        >
          <button onClick={onClose} aria-label="Close lightbox" className="absolute top-5 right-5 size-11 rounded-full glass grid place-items-center text-white hover:bg-white/15 transition-colors">
            <X className="size-5" />
          </button>

          <button onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous image" className="absolute left-3 sm:left-6 size-12 rounded-full glass grid place-items-center text-white hover:bg-white/15 transition-colors">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next image" className="absolute right-3 sm:right-6 size-12 rounded-full glass grid place-items-center text-white hover:bg-white/15 transition-colors">
            <ChevronRight className="size-6" />
          </button>

          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {item.media}
            <div className="mt-5 text-center">
              <h3 className="font-display text-2xl text-white font-medium">{item.title}</h3>
              {item.subtitle && <p className="text-sm text-white/60 mt-1">{item.subtitle}</p>}
              <p className="text-xs text-white/55 mt-2">{index + 1} / {items.length}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useLightbox(count: number) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return {
    open, index,
    openAt: (i: number) => { setIndex(i); setOpen(true); },
    close: () => setOpen(false),
    nav: (i: number) => setIndex(i),
  };
}
