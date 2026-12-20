"use client";

import { useMemo } from "react";
import { useVault, getDemoDataset } from "./store";
import { ACCOUNT_IDS, DEMO_BUDGETS, DEMO_GOALS, DEMO_START, DEMO_TODAY } from "./data/seed";
import { computeBalanceHistory } from "./finance/balances";
import { budgetStatus, detectRecurring, spendingByCategory, summarize } from "./finance/analytics";
import { generateInsights } from "./finance/insights";
import { addDays, daysInMonth, monthKey } from "./dates";
import type { Transaction } from "./types";

/**
 * Single derived view of the user's finances. Every number on the dashboard
 * comes from here, so editing one transaction updates everything at once.
 */
const cache = new WeakMap<Transaction[], ReturnType<typeof computeFinance>>();

export function useFinance() {
  const transactions = useVault((state) => state.transactions);
  return useMemo(() => {
    let view = cache.get(transactions);
    if (!view) {
      view = computeFinance(transactions);
      cache.set(transactions, view);
    }
    return view;
  }, [transactions]);
}

function computeFinance(transactions: Transaction[]) {
  {
    const { accounts, marketIndex } = getDemoDataset();
    const today = DEMO_TODAY;
    const history = computeBalanceHistory(accounts, transactions, marketIndex, DEMO_START, today);
    const current = history[history.length - 1];
    const monthAgo = history.find((point) => point.date === addDays(today, -30)) ?? history[0];
    const monthStart = `${monthKey(today)}-01`;
    const month = summarize(transactions, monthStart, today);
    const budgets = budgetStatus(transactions, DEMO_BUDGETS, today, daysInMonth(today));
    const budgetLimit = budgets.reduce((sum, budget) => sum + budget.limit, 0);
    const budgetSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);

    return {
      today,
      accounts,
      history,
      netWorth: current.total,
      balances: current.byAccount,
      monthChange: current.total - monthAgo.total,
      monthChangeRatio: monthAgo.total ? (current.total - monthAgo.total) / monthAgo.total : 0,
      month,
      categories: spendingByCategory(transactions, monthStart, today),
      budgets,
      budgetLimit,
      budgetAvailable: budgetLimit - budgetSpent,
      recurring: detectRecurring(transactions).filter((payment) => payment.nextDate > today),
      insights: generateInsights(transactions, DEMO_GOALS, today, ACCOUNT_IDS.savings),
      goals: DEMO_GOALS,
      transactions,
    };
  }
}

export type FinanceView = ReturnType<typeof useFinance>;
