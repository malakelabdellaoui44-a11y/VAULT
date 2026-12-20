"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeftRight, BarChart3, CreditCard, LayoutGrid, Menu, X, CheckCircle2, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { ALL_NAV } from "@/lib/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandPalette } from "./CommandPalette";
import { Skeleton } from "@/components/ui/primitives";

function Toaster() {
  const toasts = useVault((state) => state.toasts);
  const dismiss = useVault((state) => state.dismissToast);
  return (
    <div className="pointer-events-none fixed bottom-24 right-4 z-[60] flex flex-col gap-2 md:bottom-6 md:right-6" aria-live="polite">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = toast.tone === "positive" ? CheckCircle2 : toast.tone === "negative" ? AlertCircle : Info;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="panel pointer-events-auto flex min-w-[280px] max-w-[380px] items-center gap-3 bg-elev px-4 py-3 text-[13px]"
            >
              <Icon className={cn("h-4 w-4 shrink-0", toast.tone === "positive" ? "text-pos" : toast.tone === "negative" ? "text-neg" : "text-muted")} strokeWidth={1.8} />
              <span className="flex-1">{toast.message}</span>
              {toast.action && (
                <button
                  className="font-medium text-accent hover:underline"
                  onClick={() => {
                    toast.action!.run();
                    dismiss(toast.id);
                  }}
                >
                  {toast.action.label}
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

const MOBILE_TABS = [
  { href: "/overview", label: "Home", icon: LayoutGrid },
  { href: "/transactions", label: "Activity", icon: ArrowLeftRight },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/cards", label: "Cards", icon: CreditCard },
];

function MobileNav() {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  return (
    <>
      <nav className="fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-[20px] border border-line-strong bg-elev/90 px-2 backdrop-blur-xl md:hidden" aria-label="Mobile">
        {MOBILE_TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} className={cn("flex w-16 flex-col items-center gap-1 text-[10.5px]", active ? "text-fg" : "text-faint")}>
              <tab.icon className="h-5 w-5" strokeWidth={1.6} />
              {tab.label}
              <span className={cn("h-1 w-1 rounded-full", active ? "bg-accent" : "bg-transparent")} />
            </Link>
          );
        })}
        <button onClick={() => setMore(true)} className="flex w-16 flex-col items-center gap-1 text-[10.5px] text-faint">
          <Menu className="h-5 w-5" strokeWidth={1.6} />
          More
          <span className="h-1 w-1" />
        </button>
      </nav>
      <AnimatePresence>
        {more && (
          <motion.div className="fixed inset-0 z-50 md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/55" onClick={() => setMore(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 bottom-0 rounded-t-[22px] border-t border-line-strong bg-elev p-5 pb-8"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium">All sections</p>
                <button onClick={() => setMore(false)} aria-label="Close" className="rounded-[8px] p-1.5 text-muted">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ALL_NAV.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMore(false)} className="flex flex-col items-center gap-2 rounded-[14px] border border-line bg-card px-2 py-4 text-center text-[12px] text-muted">
                    <item.icon className="h-5 w-5" strokeWidth={1.6} />
                    {item.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ShellSkeleton() {
  return (
    <div className="space-y-5 p-4 md:p-8" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr]">
        <Skeleton className="h-[420px]" />
        <Skeleton className="h-[420px]" />
      </div>
      <Skeleton className="h-28" />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const theme = useVault((state) => state.theme);
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Local persisted state (theme, privacy, edits) is only known on the client.
  useEffect(() => {
    Promise.resolve(useVault.persist.rehydrate()).finally(() => setMounted(true));
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 pb-28 md:pb-10">
          {mounted ? (
            <motion.div key={pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
              {children}
            </motion.div>
          ) : (
            <ShellSkeleton />
          )}
        </main>
      </div>
      <MobileNav />
      <CommandPalette />
      <Toaster />
    </div>
  );
}
