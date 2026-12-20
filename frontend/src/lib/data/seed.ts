/**
 * Deterministic demo dataset — ~13 months of everyday life in Paris.
 *
 * Generated from a seeded PRNG so that every visitor (and every test run)
 * sees exactly the same history. All merchants' amounts are fictional.
 * The opening balance of the current account is calibrated so that the
 * total net worth on DEMO_TODAY is exactly NET_WORTH_TARGET.
 */
import { addDays, dayOfMonth, eachDay, monthKey, weekday, type ISODate } from "../dates";
import { toCents, type Cents } from "../money";
import type { Account, Budget, MarketIndex, SavingsGoal, Transaction, VirtualCard } from "../types";
import { computeBalances } from "../finance/balances";

export const DEMO_START: ISODate = "2025-12-01";
export const DEMO_TODAY: ISODate = "2026-12-20";
export const NET_WORTH_TARGET: Cents = 2_486_050; // €24,860.50
export const DEMO_USER = { firstName: "Malak", lastName: "El Abdellaoui", currency: "EUR" } as const;

/** mulberry32 — tiny, fast, good-enough PRNG for demo data. */
export function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export const ACCOUNT_IDS = {
  checking: "acc_everyday",
  savings: "acc_livret",
  investment: "acc_portfolio",
} as const;

const BASE_ACCOUNTS: Account[] = [
  { id: ACCOUNT_IDS.checking, name: "Everyday", type: "checking", institution: "VAULT Demo", reference: "FR76 •••• •••• 4821", openingBalance: 0, openingDate: DEMO_START },
  { id: ACCOUNT_IDS.savings, name: "Livret A", type: "savings", institution: "VAULT Demo", reference: "LIV •••• 0937", openingBalance: toCents(6200), openingDate: DEMO_START },
  { id: ACCOUNT_IDS.investment, name: "Portfolio", type: "investment", institution: "VAULT Demo · simulated", reference: "PEA •••• 5512", openingBalance: toCents(3500), openingDate: DEMO_START },
];

export const DEMO_CARDS: VirtualCard[] = [
  { id: "card_obsidian", name: "Obsidian", finish: "obsidian", displayNumber: "4000 0000 0000 2026", holder: "MALAK EL ABDELLAOUI", expiry: "09/29", frozen: false, monthlyLimit: toCents(2500) },
  { id: "card_champagne", name: "Champagne", finish: "champagne", displayNumber: "4000 0000 0000 7311", holder: "MALAK EL ABDELLAOUI", expiry: "03/28", frozen: false, monthlyLimit: toCents(1200) },
  { id: "card_forest", name: "Forest", finish: "forest", displayNumber: "4000 0000 0000 0451", holder: "MALAK EL ABDELLAOUI", expiry: "11/27", frozen: false, monthlyLimit: toCents(300) },
];

export const DEMO_BUDGETS: Budget[] = [
  { category: "groceries", limit: toCents(520) },
  { category: "restaurants", limit: toCents(300) },
  { category: "transportation", limit: toCents(160) },
  { category: "shopping", limit: toCents(240) },
  { category: "health", limit: toCents(60) },
  { category: "entertainment", limit: toCents(90) },
  { category: "education", limit: toCents(40) },
  { category: "travel", limit: toCents(150) },
  { category: "subscriptions", limit: toCents(95) },
];

export const DEMO_GOALS: SavingsGoal[] = [
  { id: "goal_apartment", name: "Paris apartment deposit", target: toCents(15000), current: toCents(3400), targetDate: "2028-09-01", monthlyContribution: toCents(250), cover: "apartment" },
  { id: "goal_emergency", name: "Emergency fund", target: toCents(9000), current: toCents(6000), targetDate: "2027-06-01", monthlyContribution: toCents(100), cover: "emergency" },
  { id: "goal_japan", name: "Trip to Japan", target: toCents(4200), current: toCents(1250), targetDate: "2027-10-01", monthlyContribution: toCents(50), cover: "japan" },
  { id: "goal_macbook", name: "New MacBook", target: toCents(1899), current: toCents(520), targetDate: "2027-04-01", monthlyContribution: toCents(0), cover: "laptop" },
];

interface MerchantSpec {
  name: string;
  min: number;
  max: number;
}

const GROCERIES: MerchantSpec[] = [
  { name: "Carrefour City", min: 14, max: 62 },
  { name: "Monoprix", min: 18, max: 85 },
  { name: "Franprix", min: 8, max: 34 },
  { name: "Picard", min: 16, max: 48 },
  { name: "Naturalia", min: 12, max: 41 },
];
const RESTAURANTS: MerchantSpec[] = [
  { name: "Big Mamma — Pink Mamma", min: 32, max: 68 },
  { name: "Pho 14", min: 13, max: 24 },
  { name: "Bistrot Paul Bert", min: 38, max: 74 },
  { name: "Café de Flore", min: 9, max: 26 },
  { name: "Sushi Shop", min: 17, max: 36 },
  { name: "Boulangerie Utopie", min: 4, max: 12 },
];
const SHOPPING: MerchantSpec[] = [
  { name: "Zara", min: 29, max: 119 },
  { name: "Sephora", min: 18, max: 86 },
  { name: "Amazon", min: 11, max: 74 },
  { name: "Fnac", min: 15, max: 129 },
  { name: "Uniqlo", min: 19, max: 69 },
];
const ENTERTAINMENT: MerchantSpec[] = [
  { name: "UGC Ciné Cité", min: 11.9, max: 11.9 },
  { name: "Musée d'Orsay", min: 16, max: 16 },
  { name: "Le Bataclan — concert", min: 35, max: 58 },
  { name: "Steam", min: 9.99, max: 39.99 },
];

/** Monthly recurring payments: [day of month, merchant, euros, category, method, card]. */
const RECURRING: Array<[number, string, number, Transaction["category"], Transaction["method"], string?]> = [
  [1, "RATP — Navigo mensuel", 86.4, "transportation", "direct_debit"],
  [3, "ON AIR Fitness", 39.9, "subscriptions", "card", "card_forest"],
  [5, "Loyer — Foncia", 1050, "housing", "bank_transfer"],
  [7, "EDF", 48.2, "housing", "direct_debit"],
  [8, "Freebox", 29.99, "housing", "direct_debit"],
  [9, "Spotify", 11.12, "subscriptions", "card", "card_forest"],
  [11, "Free Mobile", 19.99, "subscriptions", "direct_debit"],
  [14, "Netflix", 13.49, "subscriptions", "card", "card_forest"],
  [17, "Apple iCloud+", 2.99, "subscriptions", "card", "card_forest"],
];

/** One-off events that give the year some texture. */
const EVENTS: Array<[ISODate, string, number, Transaction["category"], string?]> = [
  ["2026-02-14", "Le Comptoir du Relais", 96, "restaurants", "Valentine's dinner"],
  ["2026-03-22", "SNCF Connect — Paris → Bordeaux", 78, "travel"],
  ["2026-04-02", "Udemy — TypeScript course", 14.99, "education"],
  ["2026-05-09", "Doctolib — Dentiste", 70, "health"],
  ["2026-06-18", "Gibert Joseph", 46.5, "education"],
  ["2026-07-11", "Air France — CDG → Lisbon", 238, "travel", "Summer trip"],
  ["2026-07-12", "Airbnb — Lisbon", 412, "travel", "4 nights, Alfama"],
  ["2026-07-15", "Time Out Market Lisboa", 54, "restaurants"],
  ["2026-09-01", "Fnac — Kindle", 129.99, "shopping"],
  ["2026-10-24", "SNCF Connect — Paris → Lyon", 64, "travel"],
  ["2026-11-29", "Galeries Lafayette", 148, "shopping", "Christmas gifts"],
  ["2026-12-12", "Sephora", 72.4, "shopping", "Christmas gifts"],
  ["2026-12-19", "SNCF Connect — Paris → Marseille", 92, "travel", "Christmas at home"],
];

/**
 * Simulated market index (base 100) used to value the demo portfolio.
 * Geometric random walk with a gentle positive drift. Clearly simulated.
 */
export function generateMarketIndex(from: ISODate = DEMO_START, to: ISODate = DEMO_TODAY, seed = 12): MarketIndex {
  const random = mulberry32(seed);
  const index: MarketIndex = {};
  let level = 100;
  for (const day of eachDay(from, to)) {
    const dow = weekday(day);
    if (dow !== 0 && dow !== 6) {
      // Box–Muller for a normal shock.
      const u = Math.max(random(), 1e-9);
      const v = random();
      const shock = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      level *= 1 + 0.00042 + 0.0085 * shock;
    }
    index[day] = Math.round(level * 10_000) / 10_000;
  }
  return index;
}

export interface DemoDataset {
  accounts: Account[];
  transactions: Transaction[];
  marketIndex: MarketIndex;
}

export function generateDemoTransactions(seed = 20261220): Transaction[] {
  const random = mulberry32(seed);
  const pick = <T,>(items: T[]): T => items[Math.floor(random() * items.length)];
  const amountFrom = (spec: MerchantSpec) => toCents(spec.min + random() * (spec.max - spec.min));
  const transactions: Transaction[] = [];
  let counter = 0;
  const nextId = () => `tx_${String(++counter).padStart(5, "0")}`;

  const expense = (date: ISODate, merchant: string, cents: Cents, category: Transaction["category"], extra: Partial<Transaction> = {}) =>
    transactions.push({
      id: nextId(), date, accountId: ACCOUNT_IDS.checking, merchant, amount: -Math.abs(cents), category,
      kind: "expense", status: "completed", method: "card", cardId: "card_obsidian", ...extra,
    });

  const transfer = (date: ISODate, from: string, to: string, cents: Cents, label: string) => {
    const group = `trf_${date}_${to}`;
    transactions.push(
      { id: nextId(), date, accountId: from, merchant: label, amount: -cents, category: "other", kind: "transfer", status: "completed", method: "bank_transfer", transferGroupId: group, recurring: true },
      { id: nextId(), date, accountId: to, merchant: label, amount: cents, category: to === ACCOUNT_IDS.investment ? "investments" : "other", kind: "transfer", status: "completed", method: "bank_transfer", transferGroupId: group, recurring: true },
    );
  };

  for (const day of eachDay(DEMO_START, DEMO_TODAY)) {
    const dom = dayOfMonth(day);
    const dow = weekday(day);
    const month = monthKey(day);
    const isWeekend = dow === 0 || dow === 6;
    const isDecember = month.endsWith("-12");

    if (dom === 1) {
      transactions.push({ id: nextId(), date: day, accountId: ACCOUNT_IDS.checking, merchant: "Atelier Lumen SAS — Salaire", amount: toCents(3180), category: "salary", kind: "income", status: "completed", method: "bank_transfer", recurring: true });
    }
    if (dom === 16 && ["2026-03", "2026-06", "2026-10"].includes(month)) {
      transactions.push({ id: nextId(), date: day, accountId: ACCOUNT_IDS.checking, merchant: "Malt — mission freelance", amount: toCents(420), category: "salary", kind: "income", status: "completed", method: "bank_transfer", note: "Landing page for a local bakery" });
    }
    if (dom === 2) transfer(day, ACCOUNT_IDS.checking, ACCOUNT_IDS.savings, toCents(400), "Transfer to Livret A");
    if (dom === 3) transfer(day, ACCOUNT_IDS.checking, ACCOUNT_IDS.investment, toCents(300), "Monthly investment — PEA");

    for (const [recurringDay, merchant, euros, category, method, cardId] of RECURRING) {
      if (dom === recurringDay) expense(day, merchant, toCents(euros), category, { method, cardId, recurring: true });
    }

    if (random() < (isWeekend ? 0.5 : 0.34)) {
      const spec = pick(GROCERIES);
      expense(day, spec.name, amountFrom(spec), "groceries");
    }
    const restaurantChance = [0.38, 0.16, 0.18, 0.2, 0.24, 0.46, 0.6][dow];
    if (random() < restaurantChance) {
      const spec = pick(RESTAURANTS);
      expense(day, spec.name, amountFrom(spec), "restaurants");
    }
    if (!isWeekend && random() < 0.17) expense(day, "Starbucks", toCents(4.2 + random() * 3.1), "restaurants");
    if (random() < (dow === 5 || dow === 6 ? 0.16 : 0.04)) expense(day, "Uber", toCents(9 + random() * 21), "transportation");
    if (random() < (isDecember ? 0.17 : 0.085)) {
      const spec = pick(SHOPPING);
      expense(day, spec.name, amountFrom(spec), "shopping", { cardId: random() < 0.4 ? "card_champagne" : "card_obsidian" });
    }
    if (random() < 0.035) expense(day, "Pharmacie Lafayette", toCents(6 + random() * 24), "health");
    if (random() < (isWeekend ? 0.11 : 0.04)) {
      const spec = pick(ENTERTAINMENT);
      expense(day, spec.name, amountFrom(spec), "entertainment");
    }
  }

  for (const [date, merchant, euros, category, note] of EVENTS) {
    expense(date, merchant, toCents(euros), category, { note, cardId: category === "travel" ? "card_champagne" : "card_obsidian" });
  }

  // The two most recent days are still settling.
  const pendingFrom = addDays(DEMO_TODAY, -1);
  for (const transaction of transactions) {
    if (transaction.date >= pendingFrom && transaction.kind === "expense" && transaction.method === "card") transaction.status = "pending";
  }

  return transactions.sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : a.date.localeCompare(b.date)));
}

/** Builds the full demo dataset and calibrates the current account's opening balance. */
export function generateDemoDataset(): DemoDataset {
  const transactions = generateDemoTransactions();
  const marketIndex = generateMarketIndex();
  const uncalibrated = BASE_ACCOUNTS.map((account) => ({ ...account }));
  const { total } = computeBalances(uncalibrated, transactions, marketIndex, DEMO_TODAY);
  const accounts = uncalibrated.map((account) =>
    account.id === ACCOUNT_IDS.checking ? { ...account, openingBalance: NET_WORTH_TARGET - total } : account,
  );
  return { accounts, transactions, marketIndex };
}
