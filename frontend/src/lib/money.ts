/**
 * Money helpers.
 *
 * Every monetary value in VAULT is stored as an integer number of minor units
 * (euro cents). Floating point is only used at the very edge, when a value is
 * formatted for display or when a market price multiplies a quantity (and the
 * result is immediately rounded back to cents).
 */
export type Cents = number;

export const toCents = (euros: number): Cents => Math.round(euros * 100);

export const fromCents = (cents: Cents): number => cents / 100;

export function assertCents(value: number): asserts value is Cents {
  if (!Number.isInteger(value)) {
    throw new Error(`Monetary value must be an integer number of cents, received ${value}`);
  }
}

/** Sum a list of cent values without ever leaving integer arithmetic. */
export const sumCents = (values: Cents[]): Cents => values.reduce((total, value) => total + value, 0);

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string, compact: boolean, decimals: number): Intl.NumberFormat {
  const key = `${currency}-${compact}-${decimals}`;
  let formatter = formatterCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      notation: compact ? "compact" : "standard",
      minimumFractionDigits: compact ? 0 : decimals,
      maximumFractionDigits: compact ? 1 : decimals,
    });
    formatterCache.set(key, formatter);
  }
  return formatter;
}

export interface FormatMoneyOptions {
  currency?: string;
  /** Prefix positive values with "+" (useful for transaction amounts). */
  signed?: boolean;
  compact?: boolean;
  decimals?: number;
}

export function formatMoney(cents: Cents, options: FormatMoneyOptions = {}): string {
  const { currency = "EUR", signed = false, compact = false, decimals = 2 } = options;
  const formatted = getFormatter(currency, compact, decimals).format(Math.abs(cents) / 100);
  if (cents < 0) return `−${formatted}`;
  if (signed && cents > 0) return `+${formatted}`;
  return formatted;
}

export function formatPercent(ratio: number, decimals = 1, signed = false): string {
  if (!Number.isFinite(ratio)) return "—";
  const value = (Math.abs(ratio) * 100).toFixed(decimals);
  if (ratio < 0) return `−${value}%`;
  if (signed && ratio > 0) return `+${value}%`;
  return `${value}%`;
}
