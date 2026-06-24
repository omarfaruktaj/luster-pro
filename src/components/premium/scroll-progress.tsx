"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** Thin gold progress bar fixed to the very top, reflecting page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gold-gradient z-[60]"
    />
  );
}
