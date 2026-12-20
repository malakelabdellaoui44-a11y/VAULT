/**
 * Compound growth with monthly contributions.
 *
 * With a monthly rate r, n months, starting principal P and a contribution C
 * paid at the end of each month (ordinary annuity):
 *
 *   FV = P·(1 + r)^n + C·((1 + r)^n − 1) / r        for r ≠ 0
 *   FV = P + C·n                                    for r = 0
 *
 * The annual rate is converted to an equivalent monthly rate
 * r = (1 + annual)^(1/12) − 1 so that 12 compounding months reproduce the
 * stated annual return exactly.
 */
import type { Cents } from "../money";

export const monthlyRateFromAnnual = (annualRate: number): number => Math.pow(1 + annualRate, 1 / 12) - 1;

export function futureValue(principal: Cents, monthlyContribution: Cents, annualRate: number, months: number): Cents {
  if (months < 0) throw new Error("months must be >= 0");
  const rate = monthlyRateFromAnnual(annualRate);
  if (Math.abs(rate) < 1e-12) return principal + monthlyContribution * months;
  const growth = Math.pow(1 + rate, months);
  return Math.round(principal * growth + monthlyContribution * ((growth - 1) / rate));
}

/** Purchasing power of a future amount expressed in today's euros. */
export const inflationAdjusted = (amount: Cents, annualInflation: number, months: number): Cents =>
  Math.round(amount / Math.pow(1 + annualInflation, months / 12));

/**
 * Months needed to reach `target`, or null if it is never reached within
 * `maxMonths` (e.g. no contributions and no growth).
 */
export function monthsToReach(target: Cents, principal: Cents, monthlyContribution: Cents, annualRate: number, maxMonths = 1200): number | null {
  if (principal >= target) return 0;
  const rate = monthlyRateFromAnnual(annualRate);
  let balance = principal;
  for (let month = 1; month <= maxMonths; month += 1) {
    balance = balance * (1 + rate) + monthlyContribution;
    if (balance >= target) return month;
  }
  return null;
}

/** Months to complete a savings goal with fixed contributions and no interest. */
export function monthsToGoal(target: Cents, current: Cents, monthlyContribution: Cents): number | null {
  if (current >= target) return 0;
  if (monthlyContribution <= 0) return null;
  return Math.ceil((target - current) / monthlyContribution);
}
