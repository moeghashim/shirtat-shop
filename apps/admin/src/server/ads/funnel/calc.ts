import type { FunnelPeriod, FunnelSnapshot } from "./schema.ts";

export const FUNNEL_MIN_SAMPLE = 30;

export interface FunnelStage {
  eligible: boolean;
  from: number;
  label: string;
  rate: number;
  to: number;
}

export interface ChannelTotals {
  atc: number;
  clicks: number;
  cost: number;
  conv: number;
  gbp: number;
  ic: number;
  imp: number;
  orders: number;
  pixelPur: number;
  pur: number;
  pv: number;
  reach: number;
  rev: number;
  usd: number;
  val: number;
  vc: number;
  visits: number;
}

export interface PeriodAgg {
  G: Pick<ChannelTotals, "clicks" | "conv" | "cost" | "imp" | "val">;
  M: Pick<ChannelTotals, "atc" | "clicks" | "gbp" | "ic" | "imp" | "pur" | "reach" | "rev" | "usd" | "visits">;
  S: Pick<ChannelTotals, "atc" | "ic" | "orders" | "pixelPur" | "pv" | "rev" | "vc">;
}

export function sum<T>(rows: T[], f: (row: T) => number): number {
  return rows.reduce((total, row) => total + f(row), 0);
}

export function mkStage(label: string, from: number, to: number): FunnelStage {
  return {
    eligible: from >= FUNNEL_MIN_SAMPLE,
    from,
    label,
    rate: from > 0 ? to / from : 1,
    to,
  };
}

export function worstOf(stages: FunnelStage[]): FunnelStage | null {
  let worst: FunnelStage | null = null;
  for (const stage of stages) {
    if (stage.eligible && (worst === null || stage.rate < worst.rate)) worst = stage;
  }
  return worst;
}

export function inPeriod(day: string, asOf: string, period: FunnelPeriod): boolean {
  return period === "Today" ? day === asOf : day < asOf;
}

export function aggregatePeriod(data: FunnelSnapshot, period: FunnelPeriod): PeriodAgg {
  const metaDays = data.meta.daily.filter((row) => inPeriod(row.d, data.asOf, period));
  const googleDays = data.google.daily.filter((row) => inPeriod(row.d, data.asOf, period));
  const siteDays = data.site.daily.filter((row) => inPeriod(row.d, data.asOf, period));
  return {
    G: {
      clicks: sum(googleDays, (row) => row.clicks),
      conv: sum(googleDays, (row) => row.conv),
      cost: sum(googleDays, (row) => row.costUsd),
      imp: sum(googleDays, (row) => row.imp),
      val: sum(googleDays, (row) => row.convValue),
    },
    M: {
      atc: sum(metaDays, (row) => row.atc),
      clicks: sum(metaDays, (row) => row.clicks),
      gbp: sum(metaDays, (row) => row.spendGbp),
      ic: sum(metaDays, (row) => row.ic),
      imp: sum(metaDays, (row) => row.imp),
      pur: sum(metaDays, (row) => row.pur),
      reach: period === "Today" ? sum(metaDays, (row) => row.reach) : data.meta.reach14d,
      rev: sum(metaDays, (row) => row.revUsd),
      usd: sum(metaDays, (row) => row.spendUsd),
      visits: sum(metaDays, (row) => row.visits),
    },
    S: {
      atc: sum(siteDays, (row) => row.atc),
      ic: sum(siteDays, (row) => row.ic),
      orders: sum(siteDays, (row) => row.orders),
      pixelPur: sum(siteDays, (row) => row.pixelPur),
      pv: sum(siteDays, (row) => row.pv),
      rev: sum(siteDays, (row) => row.revUsd),
      vc: sum(siteDays, (row) => row.vc),
    },
  };
}

export function metaStages(agg: PeriodAgg): FunnelStage[] {
  return [
    mkStage("Click → visit", agg.M.clicks, agg.M.visits),
    mkStage("Visit → cart", agg.M.visits, agg.M.atc),
    mkStage("Cart → checkout", agg.M.atc, agg.M.ic),
    mkStage("Checkout → purchase", agg.M.ic, agg.M.pur),
  ];
}

export function siteStages(agg: PeriodAgg): FunnelStage[] {
  return [
    mkStage("Page view → product view", agg.S.pv, agg.S.vc),
    mkStage("Product view → cart", agg.S.vc, agg.S.atc),
    mkStage("Cart → checkout", agg.S.atc, agg.S.ic),
    mkStage("Checkout → order", agg.S.ic, agg.S.orders),
  ];
}

export function lastFullDays<T extends { d: string }>(rows: T[], asOf: string, count = 7): T[] {
  return rows.filter((row) => row.d < asOf).slice(-count);
}

export function conversionRate(to: number, from: number): number {
  return from > 0 ? (to / from) * 100 : 0;
}

export function pct(to: number, from: number, digits = 1): string {
  return from > 0 ? `${((to / from) * 100).toFixed(digits)}%` : "n/a";
}

export function ratio(to: number, from: number): string {
  return from > 0 ? (to / from).toFixed(2) : "n/a";
}

export function usd(amount: number): string {
  return `$${amount.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

export function fmt(amount: number): string {
  return amount.toLocaleString("en-US");
}

export function num1(amount: number): string {
  return Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
}

export function monthDay(day: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = day.split("-");
  return `${months[Number(parts[1]) - 1]} ${Number(parts[2])}`;
}

export function ordersInWindow(data: FunnelSnapshot, period: FunnelPeriod) {
  return data.site.orders.filter((order) => inPeriod(order.date, data.asOf, period));
}
