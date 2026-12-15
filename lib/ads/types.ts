/** Read-only ads performance payload. No customer profiles, click ids, or tokens. */

export type AdsRange = "7" | "28" | "90";

export type SourceState = "error" | "live" | "not-configured";

export type SourceId =
  | "bing"
  | "fx"
  | "ga4"
  | "google"
  | "gsc"
  | "meta"
  | "orders"
  | "shopify-search";

export type AdsChannel = "direct" | "google" | "meta" | "organic" | "unrecorded";

export type AdsMode = "live" | "partial" | "sample" | "unavailable";

export interface Money {
  amount: number;
  currency: string;
}

export interface DayPoint {
  date: string;
  googleSpend: number | null;
  metaSpend: number | null;
  organicRevenue: number | null;
  revenue: number | null;
  /** Search Console is still settling for this day. */
  searchLag: boolean;
  searchClicks: number | null;
}

export interface ChannelRow {
  clicks: number | null;
  conversions: number | null;
  costPerConversion: Money | null;
  ctr: number | null;
  id: "direct" | "google" | "meta" | "organic";
  /** Performance Max spend included in the Google row, in that account's currency. */
  pmaxSpend: number | null;
  revenue: Money | null;
  shoppingSpend: number | null;
  spend: Money | null;
  /** Spend converted to USD when the account currency is not USD. */
  spendUsd: number | null;
  state: SourceState | "na";
}

export interface OrderRow {
  amount: Money;
  channel: AdsChannel;
  createdAt: string;
  date: string;
  name: string;
  tag: string;
}

export interface RankRow {
  clicks: number;
  impressions: number;
  key: string;
  position: number;
}

export interface CountMetric {
  change: number | null;
  state: SourceState;
  value: number | null;
}

export interface SeoBlock {
  bingClicks: number | null;
  bingImpressions: number | null;
  bingState: SourceState;
  clicks: CountMetric;
  pages: RankRow[];
  /** Organic clicks times this period's Google cost per click. */
  paidEquivalent: Money | null;
  position: { delta: number | null; state: SourceState; value: number | null };
  queries: RankRow[];
  revenue: { amount: number | null; change: number | null; currency: string; state: SourceState };
  sessions: CountMetric;
  shopifySearchSessions: number | null;
}

export interface AdsDashboard {
  channels: ChannelRow[];
  chartCurrency: "USD" | null;
  days: DayPoint[];
  end: string;
  fetchedAt: string;
  /** GBP to USD rate used for Meta, when Meta billed in GBP. */
  fxRate: number | null;
  mode: AdsMode;
  orderCount: number | null;
  orders: OrderRow[];
  range: AdsRange;
  rankings: RankRow[];
  revenue: Money | null;
  roas: number | null;
  seo: SeoBlock;
  sources: { id: SourceId; state: SourceState }[];
  /** Paid spend that could not be folded into one currency. */
  spendLines: Money[];
  spendUsd: number | null;
  start: string;
  unavailableDetail: string | null;
}

export type AdsPayload = { dashboard: AdsDashboard; ok: true } | { detail: string; ok: false };
