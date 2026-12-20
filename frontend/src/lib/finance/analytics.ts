/**
 * Cash-flow analytics. Every function is pure and works on integer cents.
 * Transfers between the user's own accounts are always excluded so that
 * moving money to savings is never mistaken for spending or earning.
 */
import { addDays, addMonths, daysBetween, monthKey, weekday, WEEKDAY_NAMES, type ISODate } from "../dates";
import type { Cents } from "../money";
import { normalizeMerchant } from "./categorize";
import type { Budget, CategoryId, Transaction } from "../types";

export const isCashFlow = (transaction: Transaction) => transaction.kind !== "transfer";
export const isExpense = (transaction: Transaction) => transaction.kind === "expense";
export const isIncome = (transaction: Transaction) => transaction.kind === "income";

export const inRange = (transaction: Transaction, from: ISODate, to: ISODate) => transaction.date >= from && transaction.date <= to;

export interface CashFlowSummary {
  income: Cents;
  expenses: Cents; // positive number
  net: Cents;
  /** (income − expenses) / income, or null when there was no income. */
  savingsRate: number | null;
  transactionCount: number;
}

export function summarize(transactions: Transaction[], from: ISODate, to: ISODate): CashFlowSummary {
  let income = 0;
  let expenses = 0;
  let transactionCount = 0;
  for (const transaction of transactions) {
    if (!isCashFlow(transaction) || !inRange(transaction, from, to)) continue;
    transactionCount += 1;
    // A refund (positive expense) reduces expenses rather than counting as income.
    if (isIncome(transaction)) income += transaction.amount;
    else expenses -= transaction.amount;
  }
  const net = income - expenses;
  return { income, expenses, net, savingsRate: income > 0 ? net / income : null, transactionCount };
}

export function spendingByCategory(transactions: Transaction[], from: ISODate, to: ISODate): Array<{ category: CategoryId; amount: Cents; count: number }> {
  const totals = new Map<CategoryId, { amount: Cents; count: number }>();
  for (const transaction of transactions) {
    if (!isExpense(transaction) || !inRange(transaction, from, to)) continue;
    const entry = totals.get(transaction.category) ?? { amount: 0, count: 0 };
    entry.amount -= transaction.amount;
    entry.count += 1;
    totals.set(transaction.category, entry);
  }
  return [...totals.entries()]
    .map(([category, value]) => ({ category, ...value }))
    .filter((entry) => entry.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function monthlyCashFlow(transactions: Transaction[], months: string[]): Array<{ month: string } & CashFlowSummary> {
  return months.map((month) => ({ month, ...summarize(transactions, `${month}-01`, `${month}-31`) }));
}

export interface BudgetStatus {
  category: CategoryId;
  limit: Cents;
  spent: Cents;
  remaining: Cents;
  ratio: number;
  /** Linear projection of month-end spending from the month-to-date pace. */
  projected: Cents;
}

export function budgetStatus(transactions: Transaction[], budgets: Budget[], today: ISODate, daysInCurrentMonth: number): BudgetStatus[] {
  const from = `${monthKey(today)}-01`;
  const elapsed = daysBetween(from, today) + 1;
  const spent = new Map(spendingByCategory(transactions, from, today).map((entry) => [entry.category, entry.amount]));
  return budgets.map((budget) => {
    const value = spent.get(budget.category) ?? 0;
    return {
      category: budget.category,
      limit: budget.limit,
      spent: value,
      remaining: budget.limit - value,
      ratio: budget.limit > 0 ? value / budget.limit : 0,
      projected: Math.round((value / elapsed) * daysInCurrentMonth),
    };
  });
}

export interface RecurringPayment {
  merchant: string;
  category: CategoryId;
  /** Typical (median) amount, positive. */
  amount: Cents;
  occurrences: number;
  lastDate: ISODate;
  nextDate: ISODate;
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
};

/**
 * Recurring payment detection.
 * A merchant is considered recurring when it was charged in at least three
 * distinct months, with a median interval of 26–35 days and every amount
 * within 10% of the median amount.
 */
export function detectRecurring(transactions: Transaction[]): RecurringPayment[] {
  const groups = new Map<string, Transaction[]>();
  for (const transaction of transactions) {
    if (!isExpense(transaction)) continue;
    const key = normalizeMerchant(transaction.merchant);
    const list = groups.get(key);
    if (list) list.push(transaction);
    else groups.set(key, [transaction]);
  }

  const results: RecurringPayment[] = [];
  for (const list of groups.values()) {
    if (list.length < 3) continue;
    const sorted = [...list].sort((a, b) => a.date.localeCompare(b.date));
    if (new Set(sorted.map((transaction) => monthKey(transaction.date))).size < 3) continue;
    const amounts = sorted.map((transaction) => -transaction.amount);
    const typical = median(amounts);
    if (amounts.some((amount) => Math.abs(amount - typical) > typical * 0.1)) continue;
    const intervals = sorted.slice(1).map((transaction, i) => daysBetween(sorted[i].date, transaction.date));
    const typicalInterval = median(intervals);
    if (typicalInterval < 26 || typicalInterval > 35) continue;
    const last = sorted[sorted.length - 1];
    results.push({
      merchant: last.merchant,
      category: last.category,
      amount: typical,
      occurrences: sorted.length,
      lastDate: last.date,
      nextDate: addMonths(last.date, 1),
    });
  }
  return results.sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}

/** Average spend per weekday over a window (0 = Sunday). */
export function spendingByWeekday(transactions: Transaction[], from: ISODate, to: ISODate): Array<{ weekday: number; name: string; average: Cents; total: Cents }> {
  const totals = Array.from({ length: 7 }, () => 0);
  const dayCounts = Array.from({ length: 7 }, () => 0);
  for (let day = from; day <= to; day = addDays(day, 1)) dayCounts[weekday(day)] += 1;
  for (const transaction of transactions) {
    if (isExpense(transaction) && inRange(transaction, from, to)) totals[weekday(transaction.date)] -= transaction.amount;
  }
  return totals.map((total, index) => ({
    weekday: index,
    name: WEEKDAY_NAMES[index],
    total,
    average: dayCounts[index] ? Math.round(total / dayCounts[index]) : 0,
  }));
}
