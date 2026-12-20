"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronRight, Info } from "lucide-react";
import { useFinance } from "@/lib/useFinance";
import { useVault } from "@/lib/store";
import { cn } from "@/lib/cn";
import { CATEGORIES } from "@/lib/categories";
import { DEMO_CARDS, ACCOUNT_IDS } from "@/lib/data/seed";
import { addDays, addMonths, daysBetween, formatDate, parseISODate } from "@/lib/dates";
import { formatPercent } from "@/lib/money";
import { monthsToGoal } from "@/lib/finance/projection";
import { spendingByCategory } from "@/lib/finance/analytics";
import { AnimatedMoney, CategoryIcon, Delta, Money, Panel, PanelHeader, SimulatedBadge } from "@/components/ui/primitives";
import { NetWorthChart } from "@/components/charts/NetWorthChart";
import { BankCard } from "@/components/cards/BankCard";

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] as const },
});

function useGreeting() {
  const [greeting, setGreeting] = useState("Good day");
  useEffect(() => {
    const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Paris" }).format(new Date()));
    setGreeting(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);
  return greeting;
}

export default function OverviewPage() {
  const finance = useFinance();
  const greeting = useGreeting();
  const privacy = useVault((state) => state.privacy);
  const card = DEMO_CARDS[0];
  const cardSpent = finance.transactions
    .filter((t) => t.cardId === card.id && t.kind === "expense" && t.date >= `${finance.today.slice(0, 7)}-01`)
    .reduce((sum, t) => sum - t.amount, 0);
  const categoryTotal = finance.categories.reduce((sum, entry) => sum + entry.amount, 0);
  const recent = [...finance.transactions].filter((t) => t.kind !== "transfer").slice(-7).reverse();
  const [lead, ...otherInsights] = finance.insights;
  const monthStart = `${finance.today.slice(0, 7)}-01`;
  const previousStart = addMonths(monthStart, -1);
  const previousEnd = addDays(previousStart, daysBetween(monthStart, finance.today));
  const previousMonthSpend = spendingByCategory(finance.transactions, previousStart, previousEnd).reduce((sum, e) => sum + e.amount, 0);
  const monthName = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(parseISODate(finance.today));

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 md:px-8 md:py-8">
      <motion.div {...rise()} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">Overview · {formatDate(finance.today, "long")}</p>
          <h1 className="text-[34px] leading-none tracking-[-0.02em] md:text-[44px]">
            {greeting}, <span className="font-serif italic">Malak.</span>
          </h1>
        </div>
        <SimulatedBadge label="Demo workspace · fictional data" />
      </motion.div>

      {/* Net worth (≈65%) + card column */}
      <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr]">
        <motion.div {...rise(0.05)}>
          <Panel className="h-full overflow-hidden pb-3">
            <div className="flex flex-wrap items-start justify-between gap-6 px-5 pt-5">
              <div>
                <p className="eyebrow mb-3">Total net worth</p>
                <AnimatedMoney cents={finance.netWorth} className="block text-[40px] leading-none tracking-[-0.04em] md:text-[56px]" />
                <div className="mt-3 flex items-center gap-2 text-[13px] text-muted">
                  <Delta ratio={finance.monthChangeRatio} cents={finance.monthChange} />
                  <span>in the last 30 days</span>
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-x-6 gap-y-1 text-right">
                {finance.accounts.map((account) => (
                  <div key={account.id}>
                    <dt className="text-[11px] text-faint">
                      {account.name}
                      {account.type === "investment" && <span className="ml-1 text-champagne">· sim.</span>}
                    </dt>
                    <dd className="mt-1 text-[14px]">
                      <Money cents={finance.balances[account.id]} decimals={0} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-6">
              <NetWorthChart finance={finance} height={300} />
            </div>
          </Panel>
        </motion.div>

        <motion.div {...rise(0.1)} className="flex flex-col gap-5">
          <Panel className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow">Virtual card</p>
              <Link href="/cards" className="flex items-center gap-1 text-[12px] text-muted hover:text-fg">
                Manage <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <BankCard card={card} />
            <div className="mt-5">
              <div className="flex justify-between text-[12px] text-muted">
                <span>Spent this month</span>
                <span>
                  <Money cents={cardSpent} decimals={0} /> / <Money cents={card.monthlyLimit} decimals={0} />
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-2">
                <motion.div className="h-full rounded-full bg-champagne" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (cardSpent / card.monthlyLimit) * 100)}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>
          </Panel>
          <Panel className="flex flex-1 flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Available balance</p>
              <span className="num text-[11px] text-faint">FR76 •••• 4821</span>
            </div>
            <AnimatedMoney cents={finance.balances[ACCOUNT_IDS.checking]} className="mt-4 block text-[32px] leading-none tracking-[-0.03em]" />
            <p className="mt-3 text-[12px] text-muted">Everyday account · after pending card payments</p>
          </Panel>
        </motion.div>
      </div>

      {/* KPI strip — one surface, divided, not four identical cards */}
      <motion.div {...rise(0.15)}>
        <Panel className="grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {[
            { label: `Income · ${monthName}`, value: <Money cents={finance.month.income} />, detail: "Salary paid on the 1st" },
            {
              label: `Expenses · ${monthName}`,
              value: <Money cents={finance.month.expenses} />,
              detail: <span className="flex items-center gap-1.5"><Delta ratio={previousMonthSpend ? (finance.month.expenses - previousMonthSpend) / previousMonthSpend : 0} invert /> vs same days last month</span>,
            },
            {
              label: "Savings rate",
              value: <span className="num">{finance.month.savingsRate === null ? "—" : formatPercent(finance.month.savingsRate, 1)}</span>,
              detail: "Net cash flow ÷ income, transfers excluded",
            },
            {
              label: "Available budget",
              value: <Money cents={finance.budgetAvailable} />,
              detail: <>of <Money cents={finance.budgetLimit} decimals={0} /> across 9 categories</>,
            },
          ].map((kpi, index) => (
            <div key={kpi.label} className={cn("p-5", index < 2 && "border-b border-line lg:border-b-0", index % 2 === 0 && "border-r border-line lg:border-r-0")}>
              <p className="eyebrow">{kpi.label}</p>
              <p className="mt-3 text-[22px] tracking-[-0.03em] md:text-[26px]">{kpi.value}</p>
              <p className="mt-2 text-[12px] text-faint">{kpi.detail}</p>
            </div>
          ))}
        </Panel>
      </motion.div>

      {/* Recent transactions + spending distribution */}
      <div className="grid gap-5 lg:grid-cols-12">
        <motion.div {...rise(0.2)} className="lg:col-span-7">
          <Panel className="h-full">
            <PanelHeader
              title="Recent transactions"
              eyebrow="Activity"
              action={
                <Link href="/transactions" className="flex items-center gap-1 text-[12px] text-muted hover:text-fg">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <ul className="mt-3 px-2 pb-2">
              {recent.map((transaction) => (
                <li key={transaction.id}>
                  <Link href={`/transactions?tx=${transaction.id}`} className="flex items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors hover:bg-elev">
                    <CategoryIcon category={transaction.category} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px]">{transaction.merchant}</p>
                      <p className="text-[12px] text-faint">
                        {CATEGORIES[transaction.category].label} · {formatDate(transaction.date)}
                        {transaction.status === "pending" && <span className="ml-1.5 text-champagne">· Pending</span>}
                      </p>
                    </div>
                    <Money cents={transaction.amount} signed tone="auto" className="text-[14px]" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </motion.div>

        <motion.div {...rise(0.25)} className="lg:col-span-5">
          <Panel className="h-full pb-5">
            <PanelHeader title={`Where ${monthName} went`} eyebrow="Spending distribution" />
            <div className="px-5">
              <p className="mt-4 text-[13px] text-muted">
                <Money cents={categoryTotal} className="text-fg" /> spent across {finance.categories.length} categories
              </p>
              <div className="mt-4 flex h-3 gap-[3px] overflow-hidden rounded-[6px]" role="img" aria-label="Spending share by category">
                {finance.categories.map((entry, index) => (
                  <motion.div
                    key={entry.category}
                    title={`${CATEGORIES[entry.category].label}: ${formatPercent(entry.amount / categoryTotal)}`}
                    className="h-full first:rounded-l-[6px] last:rounded-r-[6px]"
                    style={{ background: CATEGORIES[entry.category].color }}
                    initial={{ flexGrow: 0 }}
                    animate={{ flexGrow: entry.amount }}
                    transition={{ duration: 0.8, delay: index * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  />
                ))}
              </div>
              <ul className="mt-5 space-y-2.5">
                {finance.categories.slice(0, 8).map((entry) => (
                  <li key={entry.category} className="flex items-center gap-3 text-[13px]">
                    <span className="h-2 w-2 rounded-[3px]" style={{ background: CATEGORIES[entry.category].color }} />
                    <span className="flex-1 text-muted">{CATEGORIES[entry.category].label}</span>
                    <span className="num w-12 text-right text-faint">{formatPercent(entry.amount / categoryTotal, 0)}</span>
                    <Money cents={entry.amount} className="w-24 text-right" />
                  </li>
                ))}
              </ul>
            </div>
          </Panel>
        </motion.div>
      </div>

      {/* Upcoming + goals */}
      <div className="grid gap-5 lg:grid-cols-12">
        <motion.div {...rise(0.3)} className="lg:col-span-5">
          <Panel className="h-full">
            <PanelHeader title="Upcoming recurring payments" eyebrow="Next 30 days" />
            <ul className="mt-3 px-5 pb-4">
              {finance.recurring.filter((payment) => daysBetween(finance.today, payment.nextDate) <= 30).slice(0, 6).map((payment) => {
                const inDays = daysBetween(finance.today, payment.nextDate);
                return (
                  <li key={payment.merchant} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                    <div className="w-11 text-center">
                      <p className="num text-[15px] leading-none">{payment.nextDate.slice(8)}</p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">{formatDate(payment.nextDate).split(" ")[1]}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px]">{payment.merchant}</p>
                      <p className="text-[12px] text-faint">in {inDays} day{inDays > 1 ? "s" : ""} · {CATEGORIES[payment.category].label}</p>
                    </div>
                    <Money cents={-payment.amount} className="text-[13.5px]" />
                  </li>
                );
              })}
            </ul>
          </Panel>
        </motion.div>

        <motion.div {...rise(0.35)} className="lg:col-span-7">
          <Panel className="h-full pb-5">
            <PanelHeader
              title="Savings goals"
              eyebrow="Funded from Livret A"
              action={
                <Link href="/savings" className="flex items-center gap-1 text-[12px] text-muted hover:text-fg">
                  All goals <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
            <div className="mt-5 grid gap-x-8 gap-y-6 px-5 sm:grid-cols-2">
              {finance.goals.map((goal) => {
                const ratio = goal.current / goal.target;
                const months = monthsToGoal(goal.target, goal.current, goal.monthlyContribution);
                return (
                  <div key={goal.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-[13.5px]">{goal.name}</p>
                      <span className="num text-[12px] text-muted">{formatPercent(ratio, 0)}</span>
                    </div>
                    <div className="mt-2.5 flex h-1.5 gap-[2px]">
                      {Array.from({ length: 24 }, (_, i) => (
                        <motion.span
                          key={i}
                          className={cn("flex-1 rounded-[2px]", i / 24 < ratio ? "bg-fg" : "bg-bg-2")}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: i / 24 < ratio ? 0.85 : 1 }}
                          transition={{ delay: 0.4 + i * 0.015 }}
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-[12px] text-faint">
                      <Money cents={goal.current} decimals={0} /> of <Money cents={goal.target} decimals={0} />
                      {" · "}
                      {months === null ? "no monthly contribution set" : `${months} months at ${privacy ? "•••" : `€${goal.monthlyContribution / 100}`}/mo`}
                    </p>
                  </div>
                );
              })}
            </div>
          </Panel>
        </motion.div>
      </div>

      {/* VAULT Intelligence — editorial band */}
      {lead && (
        <motion.div {...rise(0.4)}>
          <Panel className="grid overflow-hidden lg:grid-cols-[1.1fr_1fr]">
            <div className="border-b border-line p-6 lg:border-b-0 lg:border-r md:p-8">
              <p className="eyebrow mb-5 flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-accent" /> VAULT Intelligence
              </p>
              <p className="font-serif text-[28px] leading-[1.15] tracking-[-0.01em] md:text-[34px]">{lead.title}</p>
              <p className="mt-4 text-[13.5px] text-muted">{lead.detail}</p>
              <p className="mt-5 flex gap-2 rounded-[12px] border border-line bg-bg-2 p-3 text-[12px] text-faint">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span><span className="text-muted">Why you see this: </span>{lead.why}</span>
              </p>
            </div>
            <ul className="divide-y divide-line">
              {otherInsights.slice(0, 4).map((insight) => (
                <li key={insight.id}>
                  <Link href={insight.href ?? "/insights"} className="group flex items-start gap-3 px-6 py-4 transition-colors hover:bg-elev">
                    <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", insight.tone === "positive" ? "bg-pos" : insight.tone === "negative" ? "bg-neg" : "bg-faint")} />
                    <div className="flex-1">
                      <p className="text-[13.5px]">{insight.title}</p>
                      <p className="mt-1 text-[12px] text-faint">{insight.detail}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-faint opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </motion.div>
      )}
    </div>
  );
}
