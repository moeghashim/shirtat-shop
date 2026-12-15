import type { AdsDashboard, AdsRange, ChannelRow, SeoBlock } from "../../../../../lib/ads/types.ts";

function channel(partial: Pick<ChannelRow, "id"> & Partial<ChannelRow>): ChannelRow {
  return {
    clicks: null,
    conversions: null,
    costPerConversion: null,
    ctr: null,
    pmaxSpend: null,
    revenue: null,
    shoppingSpend: null,
    spend: null,
    spendUsd: null,
    state: "not-configured",
    ...partial,
  };
}

const emptySeo: SeoBlock = {
  bingClicks: null,
  bingImpressions: null,
  bingState: "not-configured",
  clicks: { change: null, state: "not-configured", value: null },
  pages: [],
  paidEquivalent: null,
  position: { delta: null, state: "not-configured", value: null },
  queries: [],
  revenue: { amount: null, change: null, currency: "USD", state: "not-configured" },
  sessions: { change: null, state: "not-configured", value: null },
  shopifySearchSessions: null,
};

/** Illustrative figures from the approved mockup. Never used once a source is connected. */
export function sampleDashboard(range: AdsRange, now: Date): AdsDashboard {
  const days = ["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"];
  const meta = [9.2, 10.4, 8.8, 7.6, 6.4, 5.1, 8.5];
  const google = [10, 10, 10, 10, 10, 12, 8];
  return {
    channels: [
      channel({
        clicks: 62,
        conversions: 1,
        costPerConversion: { amount: 53.2, currency: "GBP" },
        ctr: 0.024,
        id: "meta",
        revenue: { amount: 60.97, currency: "USD" },
        spend: { amount: 53.2, currency: "GBP" },
        spendUsd: 68,
        state: "live",
      }),
      channel({
        clicks: 0,
        conversions: 0,
        ctr: null,
        id: "google",
        revenue: { amount: 0, currency: "USD" },
        shoppingSpend: 70,
        spend: { amount: 70, currency: "USD" },
        spendUsd: 70,
        state: "live",
      }),
      channel({
        conversions: 0,
        id: "direct",
        revenue: { amount: 0, currency: "USD" },
        spend: { amount: 0, currency: "USD" },
        spendUsd: 0,
        state: "live",
      }),
      channel({
        clicks: 40,
        conversions: 0,
        ctr: 0.018,
        id: "organic",
        revenue: { amount: 0, currency: "USD" },
        state: "na",
      }),
    ],
    chartCurrency: "USD",
    days: days.map((date, index) => ({
      date,
      googleSpend: google[index] ?? 0,
      metaSpend: meta[index] ?? 0,
      organicRevenue: 0,
      revenue: date === "2026-12-14" ? 60.97 : 0,
      searchClicks: [4, 6, 5, 8, 7, 6, 4][index] ?? 0,
      searchLag: index >= 4,
    })),
    end: "2026-12-14",
    fetchedAt: now.toISOString(),
    fxRate: 1.278,
    mode: "sample",
    orderCount: 1,
    orders: [
      {
        amount: { amount: 60.97, currency: "USD" },
        channel: "meta",
        createdAt: "2026-12-14T21:22:56Z",
        date: "2026-12-14",
        name: "A-1015",
        tag: "Meta / calligraphy_closeup",
      },
      {
        amount: { amount: 64.98, currency: "USD" },
        channel: "unrecorded",
        createdAt: "2026-12-13T15:00:00Z",
        date: "2026-12-13",
        name: "A-1014",
        tag: "Source not recorded",
      },
      {
        amount: { amount: 41.4, currency: "USD" },
        channel: "unrecorded",
        createdAt: "2026-12-12T15:00:00Z",
        date: "2026-12-12",
        name: "A-1013",
        tag: "Source not recorded",
      },
      {
        amount: { amount: 61.39, currency: "USD" },
        channel: "unrecorded",
        createdAt: "2026-12-11T15:00:00Z",
        date: "2026-12-11",
        name: "A-1012",
        tag: "Source not recorded",
      },
    ],
    range,
    rankings: [
      { clicks: 12, impressions: 240, key: "arabic calligraphy shirt", position: 8.2 },
      { clicks: 9, impressions: 180, key: "shirtat", position: 4.1 },
      { clicks: 6, impressions: 90, key: "calligraphy t-shirt", position: 14.6 },
    ],
    revenue: { amount: 61, currency: "USD" },
    roas: 0.44,
    seo: {
      ...emptySeo,
      bingClicks: 3,
      bingImpressions: 40,
      bingState: "live",
      clicks: { change: 0.12, state: "live", value: 40 },
      pages: [{ clicks: 18, impressions: 220, key: "/", position: 11.2 }],
      position: { delta: -1.4, state: "live", value: 18.4 },
      queries: [
        { clicks: 12, impressions: 240, key: "arabic calligraphy shirt", position: 8.2 },
        { clicks: 9, impressions: 180, key: "shirtat", position: 4.1 },
      ],
      revenue: { amount: 0, change: null, currency: "USD", state: "live" },
      sessions: { change: -0.08, state: "live", value: 120 },
      shopifySearchSessions: 7,
    },
    sources: [
      { id: "orders", state: "not-configured" },
      { id: "meta", state: "not-configured" },
      { id: "google", state: "not-configured" },
      { id: "gsc", state: "not-configured" },
      { id: "ga4", state: "not-configured" },
      { id: "bing", state: "not-configured" },
      { id: "fx", state: "not-configured" },
      { id: "shopify-search", state: "not-configured" },
    ],
    spendLines: [
      { amount: 53.2, currency: "GBP" },
      { amount: 70, currency: "USD" },
    ],
    spendUsd: 138,
    start: "2026-12-08",
    unavailableDetail: null,
  };
}

/** Connected deployment that could not read the storefront. No sample numbers. */
export function unavailableDashboard(range: AdsRange, now: Date, detail: string): AdsDashboard {
  const today = now.toISOString().slice(0, 10);
  return {
    channels: (["meta", "google", "direct", "organic"] as const).map((id) =>
      channel({ id, state: id === "organic" ? "na" : "error" }),
    ),
    chartCurrency: null,
    days: [],
    end: today,
    fetchedAt: now.toISOString(),
    fxRate: null,
    mode: "unavailable",
    orderCount: null,
    orders: [],
    range,
    rankings: [],
    revenue: null,
    roas: null,
    seo: emptySeo,
    sources: [
      { id: "orders", state: "error" },
      { id: "meta", state: "not-configured" },
      { id: "google", state: "not-configured" },
      { id: "gsc", state: "error" },
      { id: "ga4", state: "not-configured" },
      { id: "bing", state: "not-configured" },
      { id: "fx", state: "not-configured" },
      { id: "shopify-search", state: "error" },
    ],
    spendLines: [],
    spendUsd: null,
    start: today,
    unavailableDetail: detail,
  };
}
