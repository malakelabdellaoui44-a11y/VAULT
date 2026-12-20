import { describe, expect, it } from "vitest";
import { ACCOUNT_IDS, DEMO_GOALS, DEMO_START, DEMO_TODAY, NET_WORTH_TARGET, generateDemoDataset, generateDemoTransactions } from "../data/seed";
import { computeBalanceHistory, computeBalances } from "./balances";
import { detectRecurring, spendingByCategory, summarize } from "./analytics";
import { categorizeMerchant } from "./categorize";
import { futureValue, inflationAdjusted, monthsToGoal, monthsToReach } from "./projection";
import { generateInsights } from "./insights";
import { addMonths, daysBetween } from "../dates";
import { formatMoney, toCents } from "../money";
import type { Account, Transaction } from "../types";

describe("money", () => {
  it("converts euros to integer cents without float drift", () => {
    expect(toCents(0.1 + 0.2)).toBe(30);
    expect(toCents(24860.5)).toBe(2486050);
  });
  it("formats EUR amounts", () => {
    expect(formatMoney(2486050)).toBe("€24,860.50");
    expect(formatMoney(-1112)).toBe("−€11.12");
    expect(formatMoney(318000, { signed: true })).toBe("+€3,180.00");
  });
});

describe("dates", () => {
  it("clamps month arithmetic to the last day", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(daysBetween("2026-02-27", "2026-03-01")).toBe(2);
  });
});

describe("demo dataset", () => {
  const data = generateDemoDataset();

  it("is deterministic", () => {
    expect(generateDemoTransactions()).toEqual(generateDemoTransactions());
  });

  it("covers at least 12 months", () => {
    expect(daysBetween(DEMO_START, DEMO_TODAY)).toBeGreaterThanOrEqual(365);
  });

  it("stores every amount as integer cents", () => {
    expect(data.transactions.every((transaction) => Number.isInteger(transaction.amount))).toBe(true);
  });

  it("is calibrated to the advertised net worth", () => {
    expect(computeBalances(data.accounts, data.transactions, data.marketIndex, DEMO_TODAY).total).toBe(NET_WORTH_TARGET);
  });

  it("keeps the current account positive all year", () => {
    const history = computeBalanceHistory(data.accounts, data.transactions, data.marketIndex, DEMO_START, DEMO_TODAY);
    expect(Math.min(...history.map((day) => day.byAccount[ACCOUNT_IDS.checking]))).toBeGreaterThan(0);
  });

  it("balances every transfer to zero", () => {
    const groups = new Map<string, number>();
    for (const transaction of data.transactions.filter((t) => t.kind === "transfer")) {
      groups.set(transaction.transferGroupId!, (groups.get(transaction.transferGroupId!) ?? 0) + transaction.amount);
    }
    expect([...groups.values()].every((sum) => sum === 0)).toBe(true);
  });
});

describe("cash-flow analytics", () => {
  const base: Omit<Transaction, "id" | "amount" | "kind" | "category" | "accountId"> = {
    date: "2026-05-10", merchant: "X", status: "completed", method: "card",
  };
  const transactions: Transaction[] = [
    { ...base, id: "1", accountId: "a", amount: 200000, kind: "income", category: "salary" },
    { ...base, id: "2", accountId: "a", amount: -50000, kind: "expense", category: "housing" },
    { ...base, id: "3", accountId: "a", amount: -10000, kind: "expense", category: "groceries" },
    { ...base, id: "4", accountId: "a", amount: -40000, kind: "transfer", category: "other", transferGroupId: "t" },
    { ...base, id: "5", accountId: "b", amount: 40000, kind: "transfer", category: "other", transferGroupId: "t" },
  ];

  it("never counts transfers as income or expenses", () => {
    const summary = summarize(transactions, "2026-05-01", "2026-05-31");
    expect(summary.income).toBe(200000);
    expect(summary.expenses).toBe(60000);
    expect(summary.net).toBe(140000);
    expect(summary.savingsRate).toBeCloseTo(0.7);
  });

  it("returns null savings rate without income", () => {
    expect(summarize(transactions.slice(1, 3), "2026-05-01", "2026-05-31").savingsRate).toBeNull();
  });

  it("aggregates spending by category, largest first", () => {
    expect(spendingByCategory(transactions, "2026-05-01", "2026-05-31")).toEqual([
      { category: "housing", amount: 50000, count: 1 },
      { category: "groceries", amount: 10000, count: 1 },
    ]);
  });

  it("values investment accounts from the index", () => {
    const accounts: Account[] = [{ id: "p", name: "P", type: "investment", institution: "", reference: "", openingBalance: 100000, openingDate: "2026-01-01" }];
    const index = { "2026-01-01": 100, "2026-01-02": 110 };
    expect(computeBalances(accounts, [], index, "2026-01-02").total).toBe(110000);
  });
});

describe("recurring detection", () => {
  it("finds the demo subscriptions and ignores irregular merchants", () => {
    const recurring = detectRecurring(generateDemoTransactions());
    const merchants = recurring.map((payment) => payment.merchant);
    expect(merchants).toEqual(expect.arrayContaining(["Spotify", "Netflix", "Loyer — Foncia"]));
    expect(merchants).not.toContain("Monoprix");
  });
});

describe("categorisation", () => {
  it("uses keyword rules", () => {
    expect(categorizeMerchant("CARREFOUR CITY 75011").category).toBe("groceries");
    expect(categorizeMerchant("Uber *trip").category).toBe("transportation");
    expect(categorizeMerchant("Unknown shop").category).toBe("other");
  });
});

describe("projections", () => {
  it("handles the zero-interest case", () => {
    expect(futureValue(100000, 20000, 0, 12)).toBe(340000);
  });

  it("compounds a lump sum at the stated annual rate", () => {
    expect(futureValue(100000, 0, 0.05, 12)).toBe(105000);
    expect(futureValue(100000, 0, 0.05, 24)).toBe(110250);
  });

  it("matches the annuity formula with contributions", () => {
    const r = Math.pow(1.06, 1 / 12) - 1;
    const expected = Math.round(10000 * ((Math.pow(1 + r, 120) - 1) / r));
    expect(futureValue(0, 10000, 0.06, 120)).toBe(expected);
  });

  it("adjusts for inflation", () => {
    expect(inflationAdjusted(102000, 0.02, 12)).toBe(100000);
  });

  it("computes time to targets", () => {
    expect(monthsToReach(120000, 0, 10000, 0)).toBe(12);
    expect(monthsToReach(100, 0, 0, 0)).toBeNull();
    expect(monthsToGoal(15000, 3400, 400)).toBe(29);
    expect(monthsToGoal(100, 0, 0)).toBeNull();
  });
});

describe("insights", () => {
  it("only emits insights backed by data and explains each one", () => {
    const data = generateDemoDataset();
    const insights = generateInsights(data.transactions, DEMO_GOALS, DEMO_TODAY, ACCOUNT_IDS.savings);
    expect(insights.length).toBeGreaterThanOrEqual(4);
    expect(insights.every((insight) => insight.why.length > 20)).toBe(true);
    expect(generateInsights([], [], DEMO_TODAY, ACCOUNT_IDS.savings)).toEqual([]);
  });
});
