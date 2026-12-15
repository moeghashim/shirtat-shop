import type { AdsRange } from "./types";

/** Shirtat's Shopify shop timezone. Order days use this, not the server clock's zone. */
export const SHOP_TIME_ZONE = "America/New_York";

export function shopDate(instant: Date, timeZone = SHOP_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).format(instant);
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function eachDate(start: string, end: string): string[] {
  const dates: string[] = [];
  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) dates.push(cursor);
  return dates;
}

export function rangeDays(range: AdsRange): 7 | 28 | 90 {
  if (range === "28") return 28;
  if (range === "90") return 90;
  return 7;
}

export interface AdsWindow {
  end: string;
  previousEnd: string;
  previousStart: string;
  start: string;
}

/** Inclusive shop-timezone window ending today, plus the previous window of the same length. */
export function adsWindow(days: 7 | 28 | 90, now = new Date()): AdsWindow {
  const end = shopDate(now);
  const start = addDays(end, -(days - 1));
  const previousEnd = addDays(start, -1);
  const previousStart = addDays(previousEnd, -(days - 1));
  return { end, previousEnd, previousStart, start };
}

export function isoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}
