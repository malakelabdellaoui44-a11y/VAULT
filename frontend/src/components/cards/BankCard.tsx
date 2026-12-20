"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "framer-motion";
import { Snowflake } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import type { CardFinish, VirtualCard } from "@/lib/types";

const FINISHES: Record<CardFinish, { base: string; ink: string; sub: string; line: string }> = {
  obsidian: {
    base: "linear-gradient(135deg, #2a2c31 0%, #15161a 48%, #0d0e10 100%)",
    ink: "#ECEAE4",
    sub: "rgba(236,234,228,0.55)",
    line: "rgba(216,195,165,0.14)",
  },
  champagne: {
    base: "linear-gradient(135deg, #efe0c6 0%, #cdb48e 46%, #a98d64 100%)",
    ink: "#2a2218",
    sub: "rgba(42,34,24,0.6)",
    line: "rgba(60,45,25,0.16)",
  },
  forest: {
    base: "linear-gradient(135deg, #2f5a46 0%, #1c3a2d 50%, #10241b 100%)",
    ink: "#E8F0E8",
    sub: "rgba(232,240,232,0.55)",
    line: "rgba(202,245,141,0.12)",
  },
};

/**
 * Virtual card rendered with CSS 3D transforms: tilts toward the cursor and
 * a specular highlight follows the pointer. Lightweight enough for the
 * dashboard (the WebGL card is reserved for the landing hero).
 */
export function BankCard({ card, className, interactive = true }: { card: VirtualCard; className?: string; interactive?: boolean }) {
  const privacy = useVault((state) => state.privacy);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), { stiffness: 180, damping: 18 });
  const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), { stiffness: 180, damping: 18 });
  const glare = useTransform(() => `radial-gradient(circle at ${px.get() * 100}% ${py.get() * 100}%, rgba(255,255,255,0.22), transparent 45%)`);
  const finish = FINISHES[card.finish];
  const last4 = card.displayNumber.slice(-4);

  const onMove = (event: React.PointerEvent) => {
    if (!interactive || reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className={cn("[perspective:1100px]", className)}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, background: finish.base, color: finish.ink, transformStyle: "preserve-3d" }}
        className={cn(
          "relative aspect-[85.6/53.98] w-full overflow-hidden rounded-[16px] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.06)_inset]",
          card.frozen && "saturate-[0.35]",
        )}
      >
        {/* Brushed texture + geometric vault pattern */}
        <div className="absolute inset-0 opacity-60 mix-blend-overlay" style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 3px)" }} />
        <svg className="absolute -right-16 -top-20 h-[150%] w-auto" viewBox="0 0 200 200" fill="none" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => {
            const r = 18 + i * 11;
            const c = r * 0.29;
            return (
              <path
                key={i}
                d={`M${100 - r + c} ${100 - r}H${100 + r - c}L${100 + r} ${100 - r + c}V${100 + r - c}L${100 + r - c} ${100 + r}H${100 - r + c}L${100 - r} ${100 + r - c}V${100 - r + c}Z`}
                stroke={finish.line}
                strokeWidth="0.6"
              />
            );
          })}
        </svg>
        <motion.div className="pointer-events-none absolute inset-0" style={{ background: glare }} />

        <div className="relative flex h-full flex-col justify-between p-[7%]">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.34em]">
              <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
                <path d="M10.2 2.75h11.6l7.45 7.45v11.6l-7.45 7.45H10.2l-7.45-7.45V10.2z" stroke="currentColor" strokeWidth="1.6" />
                <path d="M9.5 10.5 16 23.5l6.5-13" stroke="currentColor" strokeWidth="2" />
              </svg>
              VAULT
            </span>
            <span className="text-[10px] tracking-[0.22em]" style={{ color: finish.sub }}>
              {card.name.toUpperCase()}
            </span>
          </div>
          <div className="h-[19%] w-[14%] rounded-[5px] border border-black/20" style={{ background: "linear-gradient(135deg,#efdcbc,#b8976a 55%,#e4cda7)" }} />
          <div>
            <p className={cn("num text-[clamp(13px,1.6vw,17px)] tracking-[0.14em]", privacy && "privacy-blur")}>•••• •••• •••• {last4}</p>
            <div className="mt-2 flex items-end justify-between text-[10px] tracking-[0.18em]" style={{ color: finish.sub }}>
              <span>{card.holder}</span>
              <span className="num">{card.expiry}</span>
            </div>
          </div>
        </div>

        {card.frozen && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[2px]">
            <span className="inline-flex items-center gap-2 rounded-[10px] bg-black/50 px-3 py-1.5 text-xs text-white">
              <Snowflake className="h-3.5 w-3.5" /> Frozen
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
