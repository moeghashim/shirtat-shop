import type { DesignersView } from "../../../../../../../lib/admin-api/types.ts";
import { dayStamp, shiftDay } from "../designers/-components/designer-stats";

export type SalesGranularity = "day" | "month" | "week";

export type SalesRange = 7 | 30 | 60;

export type SalesScope = { creatorId: string; kind: "designer" } | { kind: "house" } | { kind: "store" };

export type DailySalesPoint = {
  date: string;
  earnings: number;
  refunds: number;
  royalties: number;
  units: number;
};

export type PeriodChange = {
  change: string;
  positive: boolean;
};

export type RecentSaleRow = {
  amountUsd: number;
  at: string;
  designer: string;
  id: string;
  kind: "earning" | "refund";
  title: string;
  units: number;
};

export type DesignerShare = {
  id: string;
  name: string;
  net60: number;
  share: number;
  units60: number;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

function eachDay(start: string, end: string): string[] {
  const days: string[] = [];
  for (let day = start; day <= end; day = shiftDay(day, 1)) days.push(day);
  return days;
}

function applyLedgers(
  view: DesignersView,
  points: Map<string, DailySalesPoint>,
  creatorId: string | undefined,
  unitsFromLedgers: boolean,
): void {
  if (view.performance.salesUnavailable) return;
  for (const ledger of view.ledgers) {
    if (creatorId && ledger.creatorId !== creatorId) continue;
    for (const entry of ledger.entries) {
      if (entry.kind !== "earning" && entry.kind !== "refund") continue;
      const point = points.get(entry.at);
      if (!point) continue;
      if (unitsFromLedgers) {
        point.units += entry.kind === "refund" ? -entry.units : entry.units;
      }
      point.royalties = roundMoney(point.royalties + entry.amountUsd);
      if (entry.kind === "earning") point.earnings = roundMoney(point.earnings + entry.amountUsd);
      else point.refunds = roundMoney(point.refunds + Math.abs(entry.amountUsd));
    }
  }
}

function applyStoreUnits(view: DesignersView, points: Map<string, DailySalesPoint>, houseOnly: boolean): boolean {
  if (!view.storeSales || view.storeSales.salesUnavailable) return false;
  for (const day of view.storeSales.days) {
    const point = points.get(day.date);
    if (!point) continue;
    point.units += houseOnly ? day.houseUnits : day.units;
  }
  return true;
}

/** Daily units, royalties, earnings, and refunds for the store, house designs, or one designer. */
export function dailySales(
  view: DesignersView,
  asOf: string,
  days: number,
  scope: SalesScope = { kind: "store" },
): DailySalesPoint[] {
  const today = dayStamp(asOf);
  const start = shiftDay(today, -(days - 1));
  const points = new Map(
    eachDay(start, today).map((date) => [date, { date, earnings: 0, refunds: 0, royalties: 0, units: 0 }]),
  );
  if (scope.kind === "designer") {
    applyLedgers(view, points, scope.creatorId, true);
    return [...points.values()];
  }
  if (scope.kind === "house") {
    applyStoreUnits(view, points, true);
    return [...points.values()];
  }
  const storeUnits = applyStoreUnits(view, points, false);
  // Older payloads omit storeSales. A failed store read must not reuse designer-only units.
  applyLedgers(view, points, undefined, !view.storeSales && !storeUnits);
  return [...points.values()];
}

/** Store units are known from storeSales, or from designer ledgers on older payloads that omit it. */
export function storeUnitsKnown(view: DesignersView): boolean {
  if (view.storeSales) return !view.storeSales.salesUnavailable;
  return !view.performance.salesUnavailable;
}

export function sumSales(
  points: readonly DailySalesPoint[],
  key: "earnings" | "refunds" | "royalties" | "units",
): number {
  return points.reduce((total, point) => roundMoney(total + point[key]), 0);
}

export function periodChange(current: number, previous: number): PeriodChange | null {
  if (previous === 0 && current === 0) return null;
  if (previous === 0) return { change: current > 0 ? "+100%" : "−100%", positive: current > 0 };
  const percent = Math.round(((current - previous) / Math.abs(previous)) * 100);
  let sign = "";
  if (percent > 0) sign = "+";
  else if (percent < 0) sign = "−";
  return { change: `${sign}${Math.abs(percent)}%`, positive: percent >= 0 };
}

function weekStart(day: string): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  const weekday = (date.getUTCDay() + 6) % 7;
  return shiftDay(day, -weekday);
}

function monthEnd(day: string): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
}

/** Roll daily sales into day, week, or month buckets. */
export function bucketSales(points: readonly DailySalesPoint[], unit: SalesGranularity): DailySalesPoint[] {
  if (unit === "day") return [...points];
  const buckets = new Map<string, DailySalesPoint>();
  for (const point of points) {
    const key = unit === "week" ? weekStart(point.date) : `${point.date.slice(0, 7)}-01`;
    const bucket = buckets.get(key) ?? { date: key, earnings: 0, refunds: 0, royalties: 0, units: 0 };
    bucket.units += point.units;
    bucket.earnings = roundMoney(bucket.earnings + point.earnings);
    bucket.refunds = roundMoney(bucket.refunds + point.refunds);
    bucket.royalties = roundMoney(bucket.royalties + point.royalties);
    buckets.set(key, bucket);
  }
  return [...buckets.values()];
}

function tickDate(locale: "ar" | "en", value: string): string {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString(locale === "ar" ? "ar" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function rangeLabel(locale: "ar" | "en", start: string, end: string): string {
  if (start === end) return tickDate(locale, start);
  const from = new Date(`${start}T12:00:00.000Z`);
  const to = new Date(`${end}T12:00:00.000Z`);
  if (from.getUTCMonth() === to.getUTCMonth() && from.getUTCFullYear() === to.getUTCFullYear()) {
    const month = from.toLocaleDateString(locale === "ar" ? "ar" : "en-US", { month: "short", timeZone: "UTC" });
    const startDay = from.toLocaleDateString(locale === "ar" ? "ar" : "en-US", { day: "numeric", timeZone: "UTC" });
    const endDay = to.toLocaleDateString(locale === "ar" ? "ar" : "en-US", { day: "numeric", timeZone: "UTC" });
    return locale === "ar" ? `${startDay}–${endDay} ${month}` : `${month} ${startDay}–${endDay}`;
  }
  return `${tickDate(locale, start)}–${tickDate(locale, end)}`;
}

/** Axis, tooltip, and report labels. Week and month buckets clip to the selected window and today. */
export function salesPeriodLabel(
  locale: "ar" | "en",
  start: string,
  unit: SalesGranularity,
  asOf: string,
  rangeStart: string,
): string {
  if (unit === "day") return tickDate(locale, start);
  const today = dayStamp(asOf);
  const from = start < rangeStart ? rangeStart : start;
  const rawEnd = unit === "week" ? shiftDay(start, 6) : monthEnd(start);
  // Date strings, not numbers. Math.min would coerce them to NaN.
  const to = rawEnd > today ? today : rawEnd;
  return rangeLabel(locale, from, to < from ? from : to);
}

export function rangeStartDay(asOf: string, days: SalesRange): string {
  return shiftDay(dayStamp(asOf), -(days - 1));
}

export function defaultGranularity(range: SalesRange): SalesGranularity {
  return range === 60 ? "week" : "day";
}

export function recentSales(view: DesignersView, limit = 40): RecentSaleRow[] {
  if (view.performance.salesUnavailable) return [];
  const rows: RecentSaleRow[] = [];
  for (const ledger of view.ledgers) {
    for (const entry of ledger.entries) {
      if (entry.kind !== "earning" && entry.kind !== "refund") continue;
      rows.push({
        amountUsd: entry.amountUsd,
        at: entry.at,
        designer: ledger.name,
        id: `${ledger.creatorId}-${entry.id}`,
        kind: entry.kind,
        title: entry.title,
        units: entry.kind === "refund" ? -entry.units : entry.units,
      });
    }
  }
  return rows.sort((left, right) => right.at.localeCompare(left.at) || right.id.localeCompare(left.id)).slice(0, limit);
}

export function designerShares(view: DesignersView): DesignerShare[] {
  const rows = view.performance.rows
    .filter((row) => row.status === "approved")
    .map((row) => ({
      id: row.id,
      name: row.name,
      net60: row.net60,
      share: 0,
      units60: row.units60,
    }))
    .sort((left, right) => right.net60 - left.net60 || left.name.localeCompare(right.name));
  const total = rows.reduce((sum, row) => sum + Math.max(0, row.net60), 0);
  return rows.map((row) => ({
    ...row,
    share: total > 0 ? Math.round((Math.max(0, row.net60) / total) * 100) : 0,
  }));
}

export function netSales60(view: DesignersView): number {
  return roundMoney(view.performance.rows.reduce((sum, row) => sum + row.net60, 0));
}

export function units60(view: DesignersView): number {
  return view.performance.rows.reduce((sum, row) => sum + row.units60, 0);
}
