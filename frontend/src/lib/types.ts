import type { Cents } from "./money";
import type { ISODate } from "./dates";

export type CategoryId =
  | "housing"
  | "groceries"
  | "restaurants"
  | "transportation"
  | "shopping"
  | "health"
  | "entertainment"
  | "education"
  | "travel"
  | "subscriptions"
  | "salary"
  | "investments"
  | "other";

export type AccountType = "checking" | "savings" | "investment";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  institution: string;
  /** Masked, clearly fictional reference. */
  reference: string;
  openingBalance: Cents;
  openingDate: ISODate;
}

/**
 * income   — money entering the user's world (salary, refunds…)
 * expense  — money leaving the user's world
 * transfer — money moving between two of the user's own accounts.
 *            Transfers are recorded as two legs sharing a transferGroupId and
 *            are never counted as income or expenses.
 */
export type TransactionKind = "income" | "expense" | "transfer";

export type PaymentMethod = "card" | "direct_debit" | "bank_transfer";

export interface Transaction {
  id: string;
  date: ISODate;
  accountId: string;
  merchant: string;
  /** Signed amount in cents: negative = money out of the account. */
  amount: Cents;
  category: CategoryId;
  kind: TransactionKind;
  status: "completed" | "pending";
  method: PaymentMethod;
  cardId?: string;
  note?: string;
  recurring?: boolean;
  transferGroupId?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  target: Cents;
  current: Cents;
  targetDate: ISODate;
  monthlyContribution: Cents;
  cover: "apartment" | "japan" | "emergency" | "laptop" | "license" | "summer";
}

export interface Budget {
  category: CategoryId;
  limit: Cents;
}

export type CardFinish = "obsidian" | "champagne" | "forest";

export interface VirtualCard {
  id: string;
  name: string;
  finish: CardFinish;
  /** Fictional demo number, never a real PAN. */
  displayNumber: string;
  holder: string;
  expiry: string;
  frozen: boolean;
  monthlyLimit: Cents;
}

/** Daily value of the simulated market index backing the demo portfolio. */
export type MarketIndex = Record<ISODate, number>;
