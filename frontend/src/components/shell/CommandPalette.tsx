"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Download, Eye, Moon, Plus, RotateCcw, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { ALL_NAV } from "@/lib/navigation";
import { formatDate } from "@/lib/dates";
import { CategoryIcon, Kbd, Money } from "@/components/ui/primitives";

interface Command {
  id: string;
  group: "Pages" | "Actions" | "Transactions";
  label: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const open = useVault((state) => state.paletteOpen);
  const initialQuery = useVault((state) => state.paletteQuery);
  const close = useVault((state) => state.closePalette);
  const openPalette = useVault((state) => state.openPalette);
  const transactions = useVault((state) => state.transactions);
  const togglePrivacy = useVault((state) => state.togglePrivacy);
  const theme = useVault((state) => state.theme);
  const setTheme = useVault((state) => state.setTheme);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global keyboard shortcuts.
  useEffect(() => {
    let pendingG = false;
    let timer: ReturnType<typeof setTimeout>;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (useVault.getState().paletteOpen) close();
        else openPalette();
        return;
      }
      if (typing) return;
      if (event.shiftKey && event.key.toLowerCase() === "h") togglePrivacy();
      if (event.shiftKey && event.key.toLowerCase() === "l") setTheme(useVault.getState().theme === "dark" ? "light" : "dark");
      if (event.key === "/") {
        event.preventDefault();
        openPalette();
      }
      if (pendingG) {
        const match = ALL_NAV.find((item) => item.shortcut === `G ${event.key.toUpperCase()}`);
        if (match) router.push(match.href);
        pendingG = false;
      } else if (event.key.toLowerCase() === "g" && !event.shiftKey && !event.ctrlKey && !event.metaKey) {
        pendingG = true;
        clearTimeout(timer);
        timer = setTimeout(() => (pendingG = false), 900);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, openPalette, router, setTheme, togglePrivacy]);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setCursor(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open, initialQuery]);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => {
      router.push(href);
      close();
    };
    const base: Command[] = [
      ...ALL_NAV.map((item) => ({ id: item.href, group: "Pages" as const, label: item.label, hint: item.shortcut, icon: <item.icon className="h-4 w-4" strokeWidth={1.6} />, run: go(item.href) })),
      { id: "add", group: "Actions", label: "Add a transaction", icon: <Plus className="h-4 w-4" />, run: go("/transactions?new=1") },
      { id: "export", group: "Actions", label: "Export transactions (CSV)", icon: <Download className="h-4 w-4" />, run: go("/transactions?export=1") },
      { id: "privacy", group: "Actions", label: "Toggle privacy mode", hint: "⇧ H", icon: <Eye className="h-4 w-4" />, run: () => { togglePrivacy(); close(); } },
      { id: "theme", group: "Actions", label: `Switch to ${theme === "dark" ? "light" : "dark"} mode`, hint: "⇧ L", icon: <Moon className="h-4 w-4" />, run: () => { setTheme(theme === "dark" ? "light" : "dark"); close(); } },
      { id: "reset", group: "Actions", label: "Reset demo data", icon: <RotateCcw className="h-4 w-4" />, run: go("/settings#demo") },
    ];
    const needle = query.trim().toLowerCase();
    if (!needle) return base;
    const filtered = base.filter((command) => command.label.toLowerCase().includes(needle));
    const matches = [...transactions]
      .reverse()
      .filter((transaction) => transaction.merchant.toLowerCase().includes(needle) || transaction.note?.toLowerCase().includes(needle))
      .slice(0, 6)
      .map<Command>((transaction) => ({
        id: transaction.id,
        group: "Transactions",
        label: transaction.merchant,
        hint: formatDate(transaction.date),
        icon: <CategoryIcon category={transaction.category} size="sm" />,
        run: go(`/transactions?tx=${transaction.id}`),
      }));
    return [...filtered, ...matches];
  }, [query, transactions, router, close, togglePrivacy, setTheme, theme]);

  useEffect(() => setCursor(0), [query]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor((value) => Math.min(value + 1, commands.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter") {
      commands[cursor]?.run();
    } else if (event.key === "Escape") {
      close();
    }
  };

  const groups = ["Pages", "Actions", "Transactions"] as const;
  let index = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={close} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="panel relative w-full max-w-[600px] overflow-hidden bg-elev"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="h-4 w-4 text-faint" strokeWidth={1.6} />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search pages, actions and transactions…"
                className="h-14 flex-1 bg-transparent text-[15px] outline-none placeholder:text-faint"
                aria-label="Command search"
              />
              <Kbd>Esc</Kbd>
            </div>
            <div className="max-h-[52vh] overflow-y-auto p-2">
              {commands.length === 0 && <p className="px-3 py-10 text-center text-sm text-faint">No results for “{query}”.</p>}
              {groups.map((group) => {
                const items = commands.filter((command) => command.group === group);
                if (!items.length) return null;
                return (
                  <div key={group} className="mb-1">
                    <p className="eyebrow px-3 pb-1.5 pt-3">{group}</p>
                    {items.map((command) => {
                      index += 1;
                      const current = index;
                      return (
                        <button
                          key={command.id}
                          onMouseEnter={() => setCursor(current)}
                          onClick={command.run}
                          className={cn("flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[13.5px]", cursor === current ? "bg-card text-fg" : "text-muted")}
                        >
                          <span className="flex w-7 justify-center">{command.icon}</span>
                          <span className="flex-1 truncate">{command.label}</span>
                          {command.group === "Transactions" ? (
                            <span className="text-xs text-faint">
                              {command.hint} · <Money cents={transactions.find((t) => t.id === command.id)?.amount ?? 0} />
                            </span>
                          ) : (
                            command.hint && <span className="num text-[11px] text-faint">{command.hint}</span>
                          )}
                          {cursor === current && <CornerDownLeft className="h-3.5 w-3.5 text-faint" />}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
