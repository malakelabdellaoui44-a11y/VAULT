/**
 * Account balances and net-worth history.
 *
 * Cash accounts: balance = opening balance + Σ signed transaction amounts.
 * Investment account: cash flowing in buys "units" of the simulated index at
 * that day's level; the account is then valued at units × current level.
 * This keeps a single source of truth (transactions) while letting the
 * portfolio value move with the (simulated) market.
 */
import { eachDay, type ISODate } from "../dates";
import type { Cents } from "../money";
import type { Account, MarketIndex, Transaction } from "../types";

export interface BalanceSnapshot {
  byAccount: Record<string, Cents>;
  total: Cents;
}

function indexLevel(index: MarketIndex, date: ISODate, fallback: number): number {
  return index[date] ?? fallback;
}

/**
 * Walks every day between the earliest opening date and `until`, returning one
 * snapshot per day (only days >= `from` are emitted).
 */
export function computeBalanceHistory(
  accounts: Account[],
  transactions: Transaction[],
  index: MarketIndex,
  from: ISODate,
  until: ISODate,
): Array<{ date: ISODate } & BalanceSnapshot> {
  const start = accounts.reduce((earliest, account) => (account.openingDate < earliest ? account.openingDate : earliest), from);
  const byDate = new Map<ISODate, Transaction[]>();
  for (const transaction of transactions) {
    if (transaction.date > until) continue;
    const list = byDate.get(transaction.date);
    if (list) list.push(transaction);
    else byDate.set(transaction.date, [transaction]);
  }

  const cash: Record<string, Cents> = {};
  const units: Record<string, number> = {};
  let lastLevel = indexLevel(index, start, 100);

  for (const account of accounts) {
    if (account.type === "investment") units[account.id] = account.openingBalance / 100 / lastLevel;
    else cash[account.id] = account.openingBalance;
  }

  // Transactions dated before the first day still count.
  const earlier = transactions.filter((transaction) => transaction.date < start);
  const history: Array<{ date: ISODate } & BalanceSnapshot> = [];

  const apply = (transaction: Transaction, level: number) => {
    if (transaction.accountId in units) units[transaction.accountId] += transaction.amount / 100 / level;
    else if (transaction.accountId in cash) cash[transaction.accountId] += transaction.amount;
  };
  for (const transaction of earlier) apply(transaction, lastLevel);

  for (const day of eachDay(start, until)) {
    lastLevel = indexLevel(index, day, lastLevel);
    for (const transaction of byDate.get(day) ?? []) apply(transaction, lastLevel);
    if (day < from) continue;
    const byAccount: Record<string, Cents> = { ...cash };
    for (const [accountId, quantity] of Object.entries(units)) byAccount[accountId] = Math.round(quantity * lastLevel * 100);
    const total = Object.values(byAccount).reduce((sum, value) => sum + value, 0);
    history.push({ date: day, byAccount, total });
  }
  return history;
}

export function computeBalances(accounts: Account[], transactions: Transaction[], index: MarketIndex, date: ISODate): BalanceSnapshot {
  const history = computeBalanceHistory(accounts, transactions, index, date, date);
  const last = history[history.length - 1];
  return last ? { byAccount: last.byAccount, total: last.total } : { byAccount: {}, total: 0 };
}
