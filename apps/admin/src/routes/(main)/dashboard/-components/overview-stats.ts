import type { DesignersView } from "../../../../../../../lib/admin-api/types.ts";
import { dayStamp, shiftDay } from "../designers/-components/designer-stats";

export type SalesGranularity = "day" | "month" | "week";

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

/** Daily units, royalties, earnings, and refunds from ledger earning and refund lines. */
export function dailySales(view: DesignersView, asOf: string, days: number, creatorId?: string): DailySalesPoint[] {
  const today = dayStamp(asOf);
  const start = shiftDay(today, -(days - 1));
  const points = new Map(
    eachDay(start, today).map((date) => [date, { date, earnings: 0, refunds: 0, royalties: 0, units: 0 }]),
  );
  if (view.performance.salesUnavailable) return [...points.values()];
  for (const ledger of view.ledgers) {
    if (creatorId && ledger.creatorId !== creatorId) continue;
    for (const entry of ledger.entries) {
      if (entry.kind !== "earning" && entry.kind !== "refund") continue;
      const point = points.get(entry.at);
      if (!point) continue;
      const units = entry.kind === "refund" ? -entry.units : entry.units;
      point.units += units;
      point.royalties = roundMoney(point.royalties + entry.amountUsd);
      if (entry.kind === "earning") point.earnings = roundMoney(point.earnings + entry.amountUsd);
      else point.refunds = roundMoney(point.refunds + Math.abs(entry.amountUsd));
    }
  }
  return [...points.values()];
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

/** Roll daily ledger sales into day, week, or month buckets. */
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
