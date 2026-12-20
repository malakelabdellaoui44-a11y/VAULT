/**
 * Minimal RFC 4180 CSV utilities for transaction import/export.
 * Export columns: date,merchant,amount,category,kind,account,status,note
 * Amounts are written in euros with a dot decimal separator (e.g. -12.50).
 */
import { CATEGORY_IDS } from "./categories";
import { categorizeMerchant } from "./finance/categorize";
import { toCents } from "./money";
import type { Account, CategoryId, Transaction } from "./types";

const escape = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function transactionsToCsv(transactions: Transaction[], accounts: Account[]): string {
  const names = new Map(accounts.map((account) => [account.id, account.name]));
  const header = "date,merchant,amount,category,kind,account,status,note";
  const rows = transactions.map((t) =>
    [t.date, t.merchant, (t.amount / 100).toFixed(2), t.category, t.kind, names.get(t.accountId) ?? t.accountId, t.status, t.note ?? ""].map(escape).join(","),
  );
  return [header, ...rows].join("\n");
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

export interface CsvImportResult {
  transactions: Omit<Transaction, "id">[];
  errors: string[];
}

/** Requires at least date, merchant and amount columns. Unknown categories are auto-categorised. */
export function csvToTransactions(text: string, defaultAccountId: string, accounts: Account[]): CsvImportResult {
  const [header, ...rows] = parseCsv(text);
  const errors: string[] = [];
  if (!header) return { transactions: [], errors: ["The file is empty."] };
  const columns = header.map((cell) => cell.trim().toLowerCase());
  const col = (name: string) => columns.indexOf(name);
  if (col("date") < 0 || col("merchant") < 0 || col("amount") < 0) {
    return { transactions: [], errors: ["Missing required columns: date, merchant, amount."] };
  }
  const accountByName = new Map(accounts.map((account) => [account.name.toLowerCase(), account.id]));
  const transactions: Omit<Transaction, "id">[] = [];

  rows.forEach((row, index) => {
    const line = index + 2;
    const date = row[col("date")]?.trim();
    const merchant = row[col("merchant")]?.trim();
    const amountValue = Number(row[col("amount")]?.trim().replace(",", "."));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return errors.push(`Line ${line}: invalid date "${date}" (expected YYYY-MM-DD).`);
    if (!merchant) return errors.push(`Line ${line}: merchant is required.`);
    if (!Number.isFinite(amountValue) || amountValue === 0) return errors.push(`Line ${line}: invalid amount.`);
    const rawCategory = col("category") >= 0 ? row[col("category")]?.trim().toLowerCase() : "";
    const category: CategoryId = CATEGORY_IDS.includes(rawCategory as CategoryId) ? (rawCategory as CategoryId) : categorizeMerchant(merchant).category;
    const accountName = col("account") >= 0 ? row[col("account")]?.trim().toLowerCase() : "";
    transactions.push({
      date,
      merchant,
      amount: toCents(amountValue),
      category,
      kind: amountValue > 0 ? "income" : "expense",
      accountId: accountByName.get(accountName ?? "") ?? defaultAccountId,
      status: "completed",
      method: "card",
      note: col("note") >= 0 ? row[col("note")]?.trim() || undefined : undefined,
    });
  });
  return { transactions, errors };
}
