"use client";

import { useEffect, useRef, useState, forwardRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight, ArrowUpRight, Briefcase, Circle, Clapperboard, GraduationCap, HeartPulse, Home, Plane, Repeat,
  ShoppingBag, ShoppingBasket, TramFront, TrendingUp, UtensilsCrossed, type LucideIcon,
} from "lucide-react";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Home, ShoppingBasket, UtensilsCrossed, TramFront, ShoppingBag, HeartPulse, Clapperboard, GraduationCap, Plane, Repeat, Briefcase, TrendingUp, Circle,
};
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { formatMoney, formatPercent, type Cents, type FormatMoneyOptions } from "@/lib/money";
import { CATEGORIES } from "@/lib/categories";
import type { CategoryId } from "@/lib/types";

/** Money value that respects privacy mode and uses tabular figures. */
export function Money({ cents, className, tone, ...options }: { cents: Cents; className?: string; tone?: "auto" | "none" } & FormatMoneyOptions) {
  const privacy = useVault((state) => state.privacy);
  const color = tone === "auto" ? (cents > 0 ? "text-pos" : cents < 0 ? "text-fg" : "") : "";
  return (
    <span className={cn("num", color, privacy && "privacy-blur", className)} aria-label={privacy ? "Hidden amount" : undefined}>
      {formatMoney(cents, options)}
    </span>
  );
}

/** Counts from the previous value to the new one (respects reduced motion). */
export function AnimatedMoney({ cents, className, decimals = 2 }: { cents: Cents; className?: string; decimals?: number }) {
  const privacy = useVault((state) => state.privacy);
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(cents);
  const previous = useRef(cents);
  useEffect(() => {
    if (reduce) {
      setDisplay(cents);
      return;
    }
    const controls = animate(previous.current, cents, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (value) => setDisplay(Math.round(value)),
    });
    previous.current = cents;
    return () => controls.stop();
  }, [cents, reduce]);
  const [whole, fraction] = formatMoney(display, { decimals }).split(".");
  return (
    <span className={cn("num", privacy && "privacy-blur", className)}>
      {whole}
      {fraction !== undefined && <span className="text-muted">.{fraction}</span>}
    </span>
  );
}

export function Delta({ ratio, cents, className, invert = false }: { ratio: number; cents?: Cents; className?: string; invert?: boolean }) {
  const privacy = useVault((state) => state.privacy);
  const good = invert ? ratio <= 0 : ratio >= 0;
  const Icon = ratio >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("num inline-flex items-center gap-1 text-[13px]", good ? "text-pos" : "text-neg", className)}>
      <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      {formatPercent(ratio, 1)}
      {cents !== undefined && <span className={cn("text-muted", privacy && "privacy-blur")}>· {formatMoney(cents, { signed: true })}</span>}
    </span>
  );
}

export function CategoryIcon({ category, size = "md" }: { category: CategoryId; size?: "sm" | "md" | "lg" }) {
  const meta = CATEGORIES[category];
  const Icon = CATEGORY_ICONS[meta.icon] ?? Circle;
  const box = size === "sm" ? "h-7 w-7 rounded-[9px]" : size === "lg" ? "h-11 w-11 rounded-[13px]" : "h-9 w-9 rounded-[11px]";
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center border border-line", box)}
      style={{ background: `color-mix(in srgb, ${meta.color} 13%, transparent)`, color: meta.color }}
    >
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={1.6} />
    </span>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }>(
  function Button({ variant = "secondary", size = "md", className, ...props }, ref) {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex select-none items-center justify-center gap-2 font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
          size === "sm" ? "h-8 rounded-[10px] px-3 text-[13px]" : "h-10 rounded-[12px] px-4 text-sm",
          variant === "primary" && "bg-accent text-accent-ink hover:brightness-105",
          variant === "secondary" && "border border-line-strong bg-elev text-fg hover:border-[color-mix(in_srgb,var(--fg)_25%,transparent)]",
          variant === "ghost" && "text-muted hover:bg-elev hover:text-fg",
          variant === "danger" && "border border-[color-mix(in_srgb,var(--neg)_35%,transparent)] text-neg hover:bg-[color-mix(in_srgb,var(--neg)_10%,transparent)]",
          className,
        )}
        {...props}
      />
    );
  },
);

export function Panel({ className, children, as: Tag = "section", ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "article" }) {
  return (
    <Tag className={cn("panel relative", className)} {...rest}>
      {children}
    </Tag>
  );
}

export function PanelHeader({ title, eyebrow, action }: { title: string; eyebrow?: string; action?: React.ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-4 px-5 pt-5">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-[15px] font-medium tracking-[-0.01em]">{title}</h2>
      </div>
      {action}
    </header>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-[12px] bg-elev", className)} />;
}

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="num inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] border border-line-strong bg-bg-2 px-1.5 text-[11px] text-muted">{children}</kbd>;
}

export function SimulatedBadge({ label = "Demo data" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[color-mix(in_srgb,var(--champagne)_30%,transparent)] px-2 py-0.5 text-[11px] text-champagne">
      <span className="h-1.5 w-1.5 rounded-full bg-champagne" />
      {label}
    </span>
  );
}
