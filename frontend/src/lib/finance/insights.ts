/**
 * VAULT Intelligence — deterministic insights.
 *
 * Each insight is computed from the transaction data and carries a `why`
 * string describing exactly which numbers produced it. Nothing is invented:
 * if the data does not support an insight, it is simply not emitted.
 */
import { addDays, addMonths, daysBetween, formatDate, monthKey, type ISODate } from "../dates";
import { formatMoney, formatPercent, type Cents } from "../money";
import { CATEGORIES } from "../categories";
import { detectRecurring, spendingByCategory, spendingByWeekday, summarize } from "./analytics";
import { monthsToGoal } from "./projection";
import type { SavingsGoal, Transaction } from "../types";

export interface Insight {
  id: string;
  tone: "positive" | "negative" | "neutral";
  title: string;
  detail: string;
  why: string;
  href?: string;
}

export function generateInsights(transactions: Transaction[], goals: SavingsGoal[], today: ISODate, savingsAccountId: string): Insight[] {
  const insights: Insight[] = [];
  const monthStart = `${monthKey(today)}-01`;
  const elapsed = daysBetween(monthStart, today);
  const previousStart = addMonths(monthStart, -1);
  const previousSameDay = addDays(previousStart, elapsed);

  // 1. Restaurant spending vs the same point last month.
  const current = spendingByCategory(transactions, monthStart, today).find((entry) => entry.category === "restaurants");
  const previous = spendingByCategory(transactions, previousStart, previousSameDay).find((entry) => entry.category === "restaurants");
  if (current && previous && previous.amount > 0) {
    const change = (current.amount - previous.amount) / previous.amount;
    if (Math.abs(change) >= 0.05) {
      insights.push({
        id: "restaurants-trend",
        tone: change > 0 ? "negative" : "positive",
        title: `You spent ${formatPercent(Math.abs(change), 0)} ${change > 0 ? "more" : "less"} on restaurants this month.`,
        detail: `${formatMoney(current.amount)} so far, against ${formatMoney(previous.amount)} at the same point last month.`,
        why: `Restaurant expenses ${formatDate(monthStart)}–${formatDate(today)} (${current.count} transactions) compared with ${formatDate(previousStart)}–${formatDate(previousSameDay)} (${previous.count} transactions).`,
        href: "/transactions?category=restaurants",
      });
    }
  }

  // 2. Recurring subscriptions.
  const subscriptions = detectRecurring(transactions).filter((payment) => payment.category === "subscriptions");
  if (subscriptions.length) {
    const monthly = subscriptions.reduce((sum, payment) => sum + payment.amount, 0);
    insights.push({
      id: "subscriptions-total",
      tone: "neutral",
      title: `Your recurring subscriptions represent ${formatMoney(monthly)} per month.`,
      detail: `${formatMoney(monthly * 12)} a year across ${subscriptions.length} services.`,
      why: `Detected as recurring (≥3 monthly charges with stable amounts): ${subscriptions.map((payment) => `${payment.merchant} ${formatMoney(payment.amount)}`).join(", ")}.`,
      href: "/transactions?category=subscriptions",
    });
  }

  // 3. Highest spending weekday over the last 90 days (fixed bills excluded).
  const variable = transactions.filter((transaction) => !transaction.recurring);
  const weekdays = spendingByWeekday(variable, addDays(today, -89), today);
  const top = [...weekdays].sort((a, b) => b.average - a.average)[0];
  const overallAverage = Math.round(weekdays.reduce((sum, day) => sum + day.average, 0) / 7);
  if (top && top.average > 0) {
    insights.push({
      id: "weekday-peak",
      tone: "neutral",
      title: `Your highest spending day is ${top.name}.`,
      detail: `${formatMoney(top.average)} on average, versus ${formatMoney(overallAverage)} across the week.`,
      why: `Average day-to-day spending per weekday over the last 90 days, excluding recurring bills.`,
      href: "/analytics",
    });
  }

  // 4. Apartment goal ETA from the actual average monthly transfer to savings.
  const recentSavings = transactions.filter(
    (transaction) => transaction.accountId === savingsAccountId && transaction.kind === "transfer" && transaction.amount > 0 && transaction.date > addMonths(today, -3),
  );
  const averageMonthlySaving: Cents = Math.round(recentSavings.reduce((sum, transaction) => sum + transaction.amount, 0) / 3);
  const apartment = goals.find((goal) => goal.cover === "apartment");
  if (apartment && averageMonthlySaving > 0) {
    const months = monthsToGoal(apartment.target, apartment.current, averageMonthlySaving);
    if (months !== null) {
      insights.push({
        id: "apartment-eta",
        tone: "positive",
        title: `At your current savings rate, your apartment deposit could be reached in ${months} months.`,
        detail: `${formatMoney(apartment.target - apartment.current)} to go, saving ${formatMoney(averageMonthlySaving)} a month.`,
        why: `Average of transfers into Livret A over the last 3 months, applied entirely to the “${apartment.name}” goal (no interest assumed).`,
        href: "/savings",
      });
    }
  }

  // 5. Savings rate of the last complete month.
  const lastMonthStart = previousStart;
  const lastMonthEnd = addDays(monthStart, -1);
  const lastMonth = summarize(transactions, lastMonthStart, lastMonthEnd);
  if (lastMonth.savingsRate !== null) {
    insights.push({
      id: "savings-rate",
      tone: lastMonth.savingsRate >= 0.2 ? "positive" : "negative",
      title: `You kept ${formatPercent(lastMonth.savingsRate, 0)} of your income in ${formatDate(lastMonthStart, "month")}.`,
      detail: lastMonth.savingsRate >= 0.2 ? "Above the 20% benchmark of the 50/30/20 rule." : "Below the 20% benchmark of the 50/30/20 rule.",
      why: `(Income ${formatMoney(lastMonth.income)} − expenses ${formatMoney(lastMonth.expenses)}) ÷ income. Transfers between your accounts are excluded.`,
      href: "/analytics",
    });
  }

  // 6. Largest category this month.
  const largest = spendingByCategory(transactions, monthStart, today)[0];
  if (largest) {
    insights.push({
      id: "largest-category",
      tone: "neutral",
      title: `${CATEGORIES[largest.category].label} is your largest expense this month.`,
      detail: `${formatMoney(largest.amount)} across ${largest.count} transaction${largest.count > 1 ? "s" : ""}.`,
      why: `Sum of expenses by category since ${formatDate(monthStart)}.`,
      href: `/transactions?category=${largest.category}`,
    });
  }

  return insights;
}
