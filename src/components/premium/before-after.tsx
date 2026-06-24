"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterProps {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  rounded?: string;
}

/** Draggable before/after comparison slider. */
export function BeforeAfter({
  before, after, beforeLabel = "Before", afterLabel = "After", className, rounded = "rounded-3xl",
}: BeforeAfterProps) {
  const [pos, setPos] = useState(50);
  const [width, setWidth] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const move = useCallback((clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = ((clientX - rect.left) / rect.width) * 100;
    setPos(Math.max(0, Math.min(100, p)));
  }, []);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden select-none cursor-ew-resize group ${rounded} ${className ?? ""}`}
      onMouseDown={(e) => { dragging.current = true; move(e.clientX); }}
      onMouseMove={(e) => { if (dragging.current) move(e.clientX); }}
      onMouseUp={() => { dragging.current = false; }}
      onMouseLeave={() => { dragging.current = false; }}
      onTouchStart={(e) => { dragging.current = true; move(e.touches[0].clientX); }}
      onTouchMove={(e) => { if (dragging.current) move(e.touches[0].clientX); }}
      onTouchEnd={() => { dragging.current = false; }}
    >
      {/* After (full) */}
      <Image src={after} alt={afterLabel} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover pointer-events-none" draggable={false} />
      <span className="absolute top-4 right-4 z-10 px-2.5 py-1 rounded-full bg-midnight/80 text-white text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
        {afterLabel}
      </span>

      {/* Before (clipped) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ width: `${pos}%` }}>
        <div className="relative h-full" style={{ width: width || "100%", maxWidth: "none" }}>
          <Image src={before} alt={beforeLabel} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" draggable={false} />
        </div>
        <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-white/80 text-midnight text-[10px] font-semibold uppercase tracking-wider backdrop-blur">
          {beforeLabel}
        </span>
      </div>

      {/* Divider handle */}
      <div className="absolute top-0 bottom-0 z-20 pointer-events-none" style={{ left: `${pos}%`, transform: "translateX(-50%)" }}>
        <div className="h-full w-px bg-white/90 shadow-[0_0_12px_rgba(0,0,0,0.4)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-11 rounded-full bg-white shadow-lg grid place-items-center group-hover:scale-110 transition-transform">
          <MoveHorizontal className="size-5 text-midnight" />
        </div>
      </div>
    </div>
  );
}
