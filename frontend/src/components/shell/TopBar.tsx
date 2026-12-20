"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Eye, EyeOff, Moon, Search, Sun, AlertTriangle, Clock3, Repeat } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { useFinance } from "@/lib/useFinance";
import { daysBetween, formatDate } from "@/lib/dates";
import { CATEGORIES } from "@/lib/categories";
import { Kbd, Money } from "@/components/ui/primitives";
import { LogoMark } from "@/components/brand/Logo";

function IconButton({ label, onClick, children, active }: { label: string; onClick?: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "relative flex h-9 w-9 items-center justify-center rounded-[11px] border border-transparent text-muted transition-colors hover:border-line hover:bg-elev hover:text-fg active:scale-95",
        active && "border-line bg-elev text-fg",
      )}
    >
      {children}
    </button>
  );
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const finance = useFinance();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // Notifications are derived from data, never hard-coded.
  const upcoming = finance.recurring.filter((payment) => daysBetween(finance.today, payment.nextDate) <= 7);
  const overBudget = finance.budgets.filter((budget) => budget.ratio >= 0.85);
  const pending = finance.transactions.filter((transaction) => transaction.status === "pending");
  const count = upcoming.length + overBudget.length + (pending.length ? 1 : 0);

  return (
    <div className="relative" ref={ref}>
      <IconButton label={`Notifications (${count})`} onClick={() => setOpen((value) => !value)} active={open}>
        <Bell className="h-[17px] w-[17px]" strokeWidth={1.6} />
        {count > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />}
      </IconButton>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="panel absolute right-0 top-11 z-40 w-[340px] overflow-hidden bg-elev"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-medium">Notifications</p>
              <span className="text-xs text-faint">{count} items</span>
            </div>
            <ul className="max-h-[360px] overflow-y-auto">
              {overBudget.map((budget) => (
                <li key={budget.category} className="flex gap-3 border-b border-line px-4 py-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-neg" strokeWidth={1.6} />
                  <div className="text-[13px]">
                    <p>{CATEGORIES[budget.category].label} budget at {Math.round(budget.ratio * 100)}%</p>
                    <p className="text-faint">
                      <Money cents={budget.spent} /> of <Money cents={budget.limit} /> this month
                    </p>
                  </div>
                </li>
              ))}
              {upcoming.map((payment) => (
                <li key={payment.merchant} className="flex gap-3 border-b border-line px-4 py-3">
                  <Repeat className="mt-0.5 h-4 w-4 shrink-0 text-muted" strokeWidth={1.6} />
                  <div className="text-[13px]">
                    <p>{payment.merchant} renews {formatDate(payment.nextDate)}</p>
                    <p className="text-faint"><Money cents={payment.amount} /> · charged {payment.occurrences} times so far</p>
                  </div>
                </li>
              ))}
              {pending.length > 0 && (
                <li className="flex gap-3 px-4 py-3">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-champagne" strokeWidth={1.6} />
                  <div className="text-[13px]">
                    <p>{pending.length} card payments still pending</p>
                    <Link href="/transactions?status=pending" className="text-faint underline-offset-2 hover:underline" onClick={() => setOpen(false)}>
                      Review in Transactions
                    </Link>
                  </div>
                </li>
              )}
              {count === 0 && <li className="px-4 py-8 text-center text-[13px] text-faint">You&apos;re all caught up.</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TopBar() {
  const privacy = useVault((state) => state.privacy);
  const togglePrivacy = useVault((state) => state.togglePrivacy);
  const theme = useVault((state) => state.theme);
  const setTheme = useVault((state) => state.setTheme);
  const openPalette = useVault((state) => state.openPalette);
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    setNow(new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date()));
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-bg/80 px-4 backdrop-blur-xl md:px-8">
      <Link href="/overview" className="md:hidden" aria-label="Overview">
        <LogoMark />
      </Link>
      <p className="hidden text-[13px] text-muted lg:block">{now}</p>

      <button
        onClick={() => openPalette()}
        className="ml-auto flex h-9 w-full max-w-[340px] items-center gap-2.5 rounded-[11px] border border-line bg-card px-3 text-left text-[13px] text-faint transition-colors hover:border-line-strong md:ml-6 lg:ml-auto"
        aria-label="Search and commands"
      >
        <Search className="h-4 w-4" strokeWidth={1.6} />
        <span className="flex-1 truncate">Search transactions, pages, actions…</span>
        <span className="hidden gap-1 sm:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>

      <div className="flex items-center gap-1">
        <IconButton label={privacy ? "Show amounts (Shift+H)" : "Hide amounts (Shift+H)"} onClick={togglePrivacy} active={privacy}>
          {privacy ? <EyeOff className="h-[17px] w-[17px]" strokeWidth={1.6} /> : <Eye className="h-[17px] w-[17px]" strokeWidth={1.6} />}
        </IconButton>
        <IconButton label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? <Sun className="h-[17px] w-[17px]" strokeWidth={1.6} /> : <Moon className="h-[17px] w-[17px]" strokeWidth={1.6} />}
        </IconButton>
        <Notifications />
        <Link href="/settings" className="ml-1 hidden h-9 w-9 items-center justify-center rounded-[11px] bg-[color-mix(in_srgb,var(--champagne)_22%,transparent)] text-[12px] font-semibold text-champagne sm:flex" aria-label="Profile and settings">
          ME
        </Link>
      </div>
    </header>
  );
}
