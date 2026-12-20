"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { generateDemoDataset, type DemoDataset } from "./data/seed";
import type { Transaction } from "./types";

let cachedDataset: DemoDataset | null = null;
/** The immutable part of the demo (accounts, market index) is generated once. */
export function getDemoDataset(): DemoDataset {
  if (!cachedDataset) cachedDataset = generateDemoDataset();
  return cachedDataset;
}

export type Theme = "dark" | "light";

export interface Toast {
  id: number;
  message: string;
  tone: "neutral" | "positive" | "negative";
  action?: { label: string; run: () => void };
}

interface VaultState {
  transactions: Transaction[];
  privacy: boolean;
  theme: Theme;
  sidebarCollapsed: boolean;
  paletteOpen: boolean;
  paletteQuery: string;
  toasts: Toast[];
  addTransaction: (transaction: Omit<Transaction, "id">) => Transaction;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => Transaction | undefined;
  restoreTransaction: (transaction: Transaction) => void;
  importTransactions: (transactions: Omit<Transaction, "id">[]) => number;
  resetDemo: () => void;
  togglePrivacy: () => void;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  openPalette: (query?: string) => void;
  closePalette: () => void;
  pushToast: (toast: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

const newId = () => `tx_u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const byDate = (a: Transaction, b: Transaction) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date));
let toastCounter = 0;

export const useVault = create<VaultState>()(
  persist(
    (set, get) => ({
      transactions: getDemoDataset().transactions,
      privacy: false,
      theme: "dark",
      sidebarCollapsed: false,
      paletteOpen: false,
      paletteQuery: "",
      toasts: [],

      addTransaction: (input) => {
        const transaction = { ...input, id: newId() };
        set({ transactions: [...get().transactions, transaction].sort(byDate) });
        return transaction;
      },
      updateTransaction: (id, patch) =>
        set({ transactions: get().transactions.map((t) => (t.id === id ? { ...t, ...patch, id } : t)).sort(byDate) }),
      deleteTransaction: (id) => {
        const removed = get().transactions.find((t) => t.id === id);
        set({ transactions: get().transactions.filter((t) => t.id !== id) });
        return removed;
      },
      restoreTransaction: (transaction) => set({ transactions: [...get().transactions, transaction].sort(byDate) }),
      importTransactions: (items) => {
        const created = items.map((item) => ({ ...item, id: newId() + Math.random().toString(36).slice(2, 5) }));
        set({ transactions: [...get().transactions, ...created].sort(byDate) });
        return created.length;
      },
      resetDemo: () => set({ transactions: getDemoDataset().transactions }),
      togglePrivacy: () => set({ privacy: !get().privacy }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
      openPalette: (query = "") => set({ paletteOpen: true, paletteQuery: query }),
      closePalette: () => set({ paletteOpen: false, paletteQuery: "" }),
      pushToast: (toast) => {
        const id = ++toastCounter;
        set({ toasts: [...get().toasts, { ...toast, id }] });
        setTimeout(() => get().dismissToast(id), 4500);
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: "vault-demo-v1",
      // Rehydrated explicitly in AppShell so server and first client render match.
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        transactions: state.transactions,
        privacy: state.privacy,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    },
  ),
);
