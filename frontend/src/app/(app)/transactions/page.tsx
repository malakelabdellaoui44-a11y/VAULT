"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownUp, Download, Pencil, Plus, Search, Trash2, Upload, X, SlidersHorizontal, Repeat, CreditCard, Landmark, CalendarDays, Tag, StickyNote } from "lucide-react";
import { cn } from "@/lib/cn";
import { useVault } from "@/lib/store";
import { useFinance } from "@/lib/useFinance";
import { CATEGORIES, CATEGORY_IDS } from "@/lib/categories";
import { formatDate } from "@/lib/dates";
import { csvToTransactions, transactionsToCsv } from "@/lib/csv";
import { DEMO_CARDS } from "@/lib/data/seed";
import type { CategoryId, Transaction } from "@/lib/types";
import { Button, CategoryIcon, Money, Panel, SimulatedBadge } from "@/components/ui/primitives";
import { TransactionForm } from "@/components/transactions/TransactionForm";

type Sort = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";
const PAGE = 80;
const selectClass = "h-9 rounded-[10px] border border-line bg-card px-2.5 text-[13px] text-muted outline-none hover:border-line-strong";

function download(filename: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-line-strong bg-card"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <p className="text-[15px] font-medium">{title}</p>
              <button onClick={onClose} aria-label="Close" className="rounded-[9px] p-1.5 text-muted hover:bg-elev hover:text-fg">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DetailRow({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-3 text-[13px] last:border-0">
      <Icon className="h-4 w-4 text-faint" strokeWidth={1.6} />
      <span className="w-28 text-muted">{label}</span>
      <span className="flex-1 text-right">{children}</span>
    </div>
  );
}

function TransactionsView() {
  const router = useRouter();
  const params = useSearchParams();
  const finance = useFinance();
  const { addTransaction, updateTransaction, deleteTransaction, restoreTransaction, importTransactions, pushToast } = useVault();
  const fileInput = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">((params.get("category") as CategoryId) ?? "all");
  const [account, setAccount] = useState("all");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showTransfers, setShowTransfers] = useState(false);
  const [sort, setSort] = useState<Sort>("date-desc");
  const [limit, setLimit] = useState(PAGE);
  const [drawer, setDrawer] = useState<{ mode: "view" | "edit" | "new"; id?: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Deep links: ?tx=<id>, ?new=1, ?export=1
  useEffect(() => {
    const tx = params.get("tx");
    if (tx) setDrawer({ mode: "view", id: tx });
    if (params.get("new")) setDrawer({ mode: "new" });
    if (params.get("export")) {
      download("vault-transactions.csv", transactionsToCsv(finance.transactions, finance.accounts));
      pushToast({ message: `Exported ${finance.transactions.length} transactions`, tone: "positive" });
      router.replace("/transactions");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = finance.transactions.filter((t) => {
      if (!showTransfers && t.kind === "transfer") return false;
      if (category !== "all" && t.category !== category) return false;
      if (account !== "all" && t.accountId !== account) return false;
      if (status !== "all" && t.status !== status) return false;
      if (from && t.date < from) return false;
      if (to && t.date > to) return false;
      if (needle && !t.merchant.toLowerCase().includes(needle) && !(t.note ?? "").toLowerCase().includes(needle)) return false;
      return true;
    });
    const sorted = [...list];
    if (sort === "date-desc") sorted.reverse();
    if (sort === "amount-desc") sorted.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    if (sort === "amount-asc") sorted.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
    return sorted;
  }, [finance.transactions, query, category, account, status, from, to, showTransfers, sort]);

  const totals = useMemo(() => {
    let income = 0;
    let expenses = 0;
    for (const t of filtered) {
      if (t.kind === "income") income += t.amount;
      if (t.kind === "expense") expenses -= t.amount;
    }
    return { income, expenses };
  }, [filtered]);

  const visible = filtered.slice(0, limit);
  const groupByDay = sort.startsWith("date");
  const selected = drawer?.id ? finance.transactions.find((t) => t.id === drawer.id) : undefined;
  const accountName = (id: string) => finance.accounts.find((a) => a.id === id)?.name ?? id;
  const activeFilters = [category !== "all", account !== "all", status !== "all", Boolean(from), Boolean(to), showTransfers, Boolean(query)].filter(Boolean).length;

  const closeDrawer = () => {
    setDrawer(null);
    setConfirmDelete(false);
    if (params.toString()) router.replace("/transactions");
  };

  const onImport = async (file: File) => {
    const result = csvToTransactions(await file.text(), finance.accounts[0].id, finance.accounts);
    if (result.transactions.length) {
      const count = importTransactions(result.transactions);
      pushToast({ message: `Imported ${count} transaction${count > 1 ? "s" : ""}${result.errors.length ? ` · ${result.errors.length} line(s) skipped` : ""}`, tone: "positive" });
    } else {
      pushToast({ message: result.errors[0] ?? "No valid rows found", tone: "negative" });
    }
  };

  let lastDay = "";

  return (
    <div className="mx-auto max-w-[1240px] space-y-5 px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">Workspace</p>
          <h1 className="text-[32px] leading-none tracking-[-0.02em] md:text-[40px]">Transactions</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileInput} type="file" accept=".csv,text/csv" className="hidden" onChange={(event) => event.target.files?.[0] && onImport(event.target.files[0]).finally(() => (event.target.value = ""))} />
          <Button size="sm" onClick={() => fileInput.current?.click()}><Upload className="h-3.5 w-3.5" /> Import CSV</Button>
          <Button size="sm" onClick={() => { download("vault-transactions.csv", transactionsToCsv(filtered, finance.accounts)); pushToast({ message: `Exported ${filtered.length} transactions`, tone: "positive" }); }}>
            <Download className="h-3.5 w-3.5" /> Export CSV
          </Button>
          <Button size="sm" variant="primary" onClick={() => setDrawer({ mode: "new" })}><Plus className="h-3.5 w-3.5" /> Add transaction</Button>
        </div>
      </div>

      <Panel className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-9 min-w-[220px] flex-1 items-center gap-2 rounded-[10px] border border-line bg-bg-2 px-3">
            <Search className="h-4 w-4 text-faint" strokeWidth={1.6} />
            <input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(PAGE); }} placeholder="Search merchant or note" className="flex-1 bg-transparent text-[13px] outline-none placeholder:text-faint" aria-label="Search transactions" />
          </div>
          <select className={selectClass} value={category} onChange={(event) => { setCategory(event.target.value as CategoryId | "all"); setLimit(PAGE); }} aria-label="Category">
            <option value="all">All categories</option>
            {CATEGORY_IDS.map((id) => <option key={id} value={id}>{CATEGORIES[id].label}</option>)}
          </select>
          <select className={selectClass} value={account} onChange={(event) => setAccount(event.target.value)} aria-label="Account">
            <option value="all">All accounts</option>
            {finance.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <select className={selectClass} value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Status">
            <option value="all">Any status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
          <div className="flex items-center gap-1.5 text-[12px] text-faint">
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={cn(selectClass, "num")} aria-label="From date" />
            –
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className={cn(selectClass, "num")} aria-label="To date" />
          </div>
          <select className={selectClass} value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label="Sort">
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Largest amount</option>
            <option value="amount-asc">Smallest amount</option>
          </select>
          <label className="flex h-9 items-center gap-2 px-2 text-[12.5px] text-muted">
            <input type="checkbox" checked={showTransfers} onChange={(event) => setShowTransfers(event.target.checked)} className="accent-[var(--accent)]" />
            Show transfers
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-1 pt-3 text-[12.5px] text-muted">
          <span className="flex items-center gap-1.5"><SlidersHorizontal className="h-3.5 w-3.5" /> {filtered.length} transactions</span>
          <span>In <Money cents={totals.income} className="text-pos" /></span>
          <span>Out <Money cents={-totals.expenses} className="text-fg" /></span>
          {activeFilters > 0 && (
            <button
              className="ml-auto text-faint underline-offset-2 hover:text-fg hover:underline"
              onClick={() => { setQuery(""); setCategory("all"); setAccount("all"); setStatus("all"); setFrom(""); setTo(""); setShowTransfers(false); }}
            >
              Clear {activeFilters} filter{activeFilters > 1 ? "s" : ""}
            </button>
          )}
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-20 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-[16px] border border-line bg-bg-2">
              <ArrowDownUp className="h-5 w-5 text-faint" strokeWidth={1.5} />
            </div>
            <p className="font-serif text-[26px] italic">Nothing matches.</p>
            <p className="mt-2 max-w-sm text-[13px] text-muted">No transaction fits these filters. Widen the date range or clear the search to see more.</p>
          </div>
        ) : (
          <ul>
            {visible.map((t) => {
              const header = groupByDay && t.date !== lastDay;
              lastDay = t.date;
              return (
                <li key={t.id}>
                  {header && <p className="sticky top-16 z-10 border-b border-line bg-card/95 px-5 py-2 text-[11.5px] font-medium uppercase tracking-[0.1em] text-faint backdrop-blur">{formatDate(t.date, "day")}</p>}
                  <button onClick={() => setDrawer({ mode: "view", id: t.id })} className="flex w-full items-center gap-4 border-b border-line px-5 py-3 text-left transition-colors last:border-0 hover:bg-elev">
                    <CategoryIcon category={t.category} />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 truncate text-[13.5px]">
                        {t.merchant}
                        {t.recurring && <Repeat className="h-3 w-3 shrink-0 text-faint" aria-label="Recurring" />}
                      </p>
                      <p className="truncate text-[12px] text-faint">
                        {CATEGORIES[t.category].label} · {accountName(t.accountId)}
                        {!groupByDay && ` · ${formatDate(t.date)}`}
                        {t.note && ` · ${t.note}`}
                      </p>
                    </div>
                    {t.status === "pending" && <span className="hidden rounded-[7px] border border-[color-mix(in_srgb,var(--champagne)_30%,transparent)] px-1.5 py-0.5 text-[11px] text-champagne sm:inline">Pending</span>}
                    <Money cents={t.amount} signed tone={t.kind === "transfer" ? "none" : "auto"} className={cn("w-28 text-right text-[14px]", t.kind === "transfer" && "text-muted")} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {filtered.length > limit && (
          <div className="border-t border-line p-3 text-center">
            <Button variant="ghost" size="sm" onClick={() => setLimit((value) => value + PAGE)}>Show {Math.min(PAGE, filtered.length - limit)} more</Button>
          </div>
        )}
      </Panel>

      <Drawer open={drawer !== null} onClose={closeDrawer} title={drawer?.mode === "new" ? "New transaction" : drawer?.mode === "edit" ? "Edit transaction" : "Transaction details"}>
        {drawer?.mode === "new" && (
          <TransactionForm
            accounts={finance.accounts}
            today={finance.today}
            onCancel={closeDrawer}
            onSubmit={(value) => {
              const created = addTransaction(value);
              pushToast({ message: `${created.merchant} added`, tone: "positive" });
              setDrawer({ mode: "view", id: created.id });
            }}
          />
        )}
        {drawer?.mode === "edit" && selected && (
          <TransactionForm
            initial={selected}
            accounts={finance.accounts}
            today={finance.today}
            onCancel={() => setDrawer({ mode: "view", id: selected.id })}
            onSubmit={(value) => {
              updateTransaction(selected.id, value);
              pushToast({ message: "Changes saved", tone: "positive" });
              setDrawer({ mode: "view", id: selected.id });
            }}
          />
        )}
        {drawer?.mode === "view" && !selected && <p className="text-[13px] text-muted">This transaction no longer exists.</p>}
        {drawer?.mode === "view" && selected && (
          <div>
            <div className="flex flex-col items-center pb-6 text-center">
              <CategoryIcon category={selected.category} size="lg" />
              <p className="mt-4 text-[15px]">{selected.merchant}</p>
              <Money cents={selected.amount} signed className="mt-2 text-[34px] tracking-[-0.03em]" />
              <span className={cn("mt-3 rounded-[8px] border px-2 py-0.5 text-[11.5px]", selected.status === "pending" ? "border-[color-mix(in_srgb,var(--champagne)_35%,transparent)] text-champagne" : "border-line text-muted")}>
                {selected.status === "pending" ? "Pending" : "Completed"}
              </span>
            </div>
            <Panel as="div" className="bg-bg-2 px-4 shadow-none">
              <DetailRow icon={CalendarDays} label="Date">{formatDate(selected.date, "long")}</DetailRow>
              <DetailRow icon={Tag} label="Category">{CATEGORIES[selected.category].label}</DetailRow>
              <DetailRow icon={Landmark} label="Account">{accountName(selected.accountId)}</DetailRow>
              <DetailRow icon={CreditCard} label="Payment method">
                {selected.method === "card" ? (DEMO_CARDS.find((c) => c.id === selected.cardId)?.name ?? "Debit") + " card" : selected.method === "direct_debit" ? "Direct debit" : "Bank transfer"}
              </DetailRow>
              <DetailRow icon={Repeat} label="Recurring">{selected.recurring ? "Monthly" : "No"}</DetailRow>
              <DetailRow icon={StickyNote} label="Note">{selected.note ?? <span className="text-faint">—</span>}</DetailRow>
            </Panel>
            {selected.kind === "transfer" ? (
              <p className="mt-5 text-[12.5px] text-faint">Transfers between your own accounts are excluded from income and expenses. They can&apos;t be edited individually in demo mode.</p>
            ) : (
              <div className="mt-6 flex gap-2">
                <Button className="flex-1" onClick={() => setDrawer({ mode: "edit", id: selected.id })}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                {confirmDelete ? (
                  <Button
                    variant="danger"
                    className="flex-1"
                    onClick={() => {
                      const removed = deleteTransaction(selected.id);
                      closeDrawer();
                      if (removed) pushToast({ message: `${removed.merchant} deleted`, tone: "neutral", action: { label: "Undo", run: () => restoreTransaction(removed) } });
                    }}
                  >
                    Confirm delete
                  </Button>
                ) : (
                  <Button variant="danger" className="flex-1" onClick={() => setConfirmDelete(true)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>

      <div className="flex justify-center pt-2"><SimulatedBadge label="Fictional transactions · stored in this browser only" /></div>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense>
      <TransactionsView />
    </Suspense>
  );
}
