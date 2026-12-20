/**
 * Calendar helpers working exclusively on ISO dates ("YYYY-MM-DD") in UTC,
 * so that results never depend on the visitor's time zone.
 */
export type ISODate = string;

const DAY_MS = 86_400_000;

export const parseISODate = (date: ISODate): Date => new Date(`${date}T00:00:00Z`);

export const toISODate = (date: Date): ISODate => date.toISOString().slice(0, 10);

export const addDays = (date: ISODate, days: number): ISODate =>
  toISODate(new Date(parseISODate(date).getTime() + days * DAY_MS));

export const daysBetween = (from: ISODate, to: ISODate): number =>
  Math.round((parseISODate(to).getTime() - parseISODate(from).getTime()) / DAY_MS);

/** Adds calendar months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: ISODate, months: number): ISODate {
  const source = parseISODate(date);
  const year = source.getUTCFullYear();
  const month = source.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toISODate(new Date(Date.UTC(year, month, Math.min(source.getUTCDate(), lastDay))));
}

export const monthKey = (date: ISODate): string => date.slice(0, 7);

export const weekday = (date: ISODate): number => parseISODate(date).getUTCDay();

export const dayOfMonth = (date: ISODate): number => parseISODate(date).getUTCDate();

export const startOfMonth = (date: ISODate): ISODate => `${date.slice(0, 7)}-01`;

export function daysInMonth(date: ISODate): number {
  const source = parseISODate(date);
  return new Date(Date.UTC(source.getUTCFullYear(), source.getUTCMonth() + 1, 0)).getUTCDate();
}

export function* eachDay(from: ISODate, to: ISODate): Generator<ISODate> {
  for (let current = from; current <= to; current = addDays(current, 1)) yield current;
}

export const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function formatDate(date: ISODate, style: "short" | "long" | "month" | "day" = "short"): string {
  const options: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : style === "month"
        ? { month: "short", year: "numeric" }
        : style === "day"
          ? { weekday: "short", day: "numeric", month: "short" }
          : { day: "numeric", month: "short" };
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(parseISODate(date));
}
