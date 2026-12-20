"use client";

import { useState } from "react";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { CATEGORIES, CATEGORY_IDS } from "@/lib/categories";
import { categorizeMerchant } from "@/lib/finance/categorize";
import { toCents } from "@/lib/money";
import { DEMO_START } from "@/lib/data/seed";
import type { Account, CategoryId, Transaction } from "@/lib/types";
import { Button } from "@/components/ui/primitives";

export const transactionSchema = z.object({
  merchant: z.string().trim().min(2, "Enter at least 2 characters").max(80, "80 characters maximum"),
  amount: z.coerce.number({ invalid_type_error: "Enter an amount" }).positive("Amount must be greater than 0").max(1_000_000, "Amount is too large"),
  kind: z.enum(["expense", "income"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date").refine((value) => value >= DEMO_START && value <= "2030-12-31", "Date is outside the supported range"),
  category: z.enum(CATEGORY_IDS as [CategoryId, ...CategoryId[]]),
  accountId: z.string().min(1),
  note: z.string().max(280, "280 characters maximum").optional(),
  recurring: z.boolean(),
});

type FormValues = { merchant: string; amount: string; kind: "expense" | "income"; date: string; category: CategoryId; accountId: string; note: string; recurring: boolean };
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const fieldClass = "h-10 w-full rounded-[11px] border border-line-strong bg-bg-2 px-3 text-[13.5px] outline-none transition-colors focus:border-[color-mix(in_srgb,var(--accent)_60%,transparent)]";

function Field({ label, error, children, hint }: { label: string; error?: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[12px] text-muted">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-[12px] text-neg" role="alert">{error}</span> : hint && <span className="mt-1.5 block text-[12px] text-faint">{hint}</span>}
    </label>
  );
}

export function TransactionForm({
  initial,
  accounts,
  today,
  onSubmit,
  onCancel,
}: {
  initial?: Transaction;
  accounts: Account[];
  today: string;
  onSubmit: (value: Omit<Transaction, "id">) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<FormValues>({
    merchant: initial?.merchant ?? "",
    amount: initial ? (Math.abs(initial.amount) / 100).toFixed(2) : "",
    kind: initial?.kind === "income" ? "income" : "expense",
    date: initial?.date ?? today,
    category: initial?.category ?? "other",
    accountId: initial?.accountId ?? accounts[0].id,
    note: initial?.note ?? "",
    recurring: initial?.recurring ?? false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [categoryTouched, setCategoryTouched] = useState(Boolean(initial));
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setValues((current) => ({ ...current, [key]: value }));

  const onMerchant = (merchant: string) => {
    set("merchant", merchant);
    if (categoryTouched) return;
    const result = categorizeMerchant(merchant);
    set("category", result.category);
    setSuggestion(result.matchedKeyword);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = transactionSchema.safeParse({ ...values, note: values.note || undefined });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) next[issue.path[0] as keyof FormValues] ??= issue.message;
      setErrors(next);
      return;
    }
    const data = parsed.data;
    const cents = toCents(data.amount);
    onSubmit({
      merchant: data.merchant,
      amount: data.kind === "expense" ? -cents : cents,
      kind: data.kind,
      date: data.date,
      category: data.category,
      accountId: data.accountId,
      note: data.note,
      recurring: data.recurring,
      status: initial?.status ?? (data.date > today ? "pending" : "completed"),
      method: initial?.method ?? "card",
      cardId: initial?.cardId,
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex rounded-[12px] border border-line bg-bg-2 p-1" role="radiogroup" aria-label="Type">
        {(["expense", "income"] as const).map((kind) => (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={values.kind === kind}
            onClick={() => set("kind", kind)}
            className={cn("h-8 flex-1 rounded-[9px] text-[13px] capitalize transition-colors", values.kind === kind ? "bg-elev text-fg shadow-sm" : "text-faint")}
          >
            {kind}
          </button>
        ))}
      </div>
      <Field label="Merchant" error={errors.merchant}>
        <input className={fieldClass} value={values.merchant} onChange={(event) => onMerchant(event.target.value)} placeholder="e.g. Monoprix" autoFocus />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount (€)" error={errors.amount}>
          <input className={cn(fieldClass, "num")} inputMode="decimal" value={values.amount} onChange={(event) => set("amount", event.target.value.replace(",", "."))} placeholder="0.00" />
        </Field>
        <Field label="Date" error={errors.date}>
          <input type="date" className={cn(fieldClass, "num")} value={values.date} onChange={(event) => set("date", event.target.value)} />
        </Field>
      </div>
      <Field
        label="Category"
        error={errors.category}
        hint={suggestion && !categoryTouched ? <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3" /> Suggested because the merchant contains “{suggestion}”</span> : undefined}
      >
        <select
          className={fieldClass}
          value={values.category}
          onChange={(event) => {
            setCategoryTouched(true);
            set("category", event.target.value as CategoryId);
          }}
        >
          {CATEGORY_IDS.map((id) => (
            <option key={id} value={id}>{CATEGORIES[id].label}</option>
          ))}
        </select>
      </Field>
      <Field label="Account" error={errors.accountId}>
        <select className={fieldClass} value={values.accountId} onChange={(event) => set("accountId", event.target.value)}>
          {accounts.filter((account) => account.type !== "investment").map((account) => (
            <option key={account.id} value={account.id}>{account.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Note" error={errors.note}>
        <textarea className={cn(fieldClass, "h-20 resize-none py-2.5")} value={values.note} onChange={(event) => set("note", event.target.value)} placeholder="Optional" />
      </Field>
      <label className="flex items-center gap-3 text-[13px] text-muted">
        <input type="checkbox" checked={values.recurring} onChange={(event) => set("recurring", event.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
        Mark as a monthly recurring payment
      </label>
      <div className="flex gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel} className="flex-1">Cancel</Button>
        <Button type="submit" variant="primary" className="flex-1">{initial ? "Save changes" : "Add transaction"}</Button>
      </div>
    </form>
  );
}
