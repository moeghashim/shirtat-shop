import { addDays, eachDate, type AdsWindow } from "./dates";
import type {
  AdsChannel,
  AdsDashboard,
  AdsMode,
  AdsRange,
  ChannelRow,
  CountMetric,
  DayPoint,
  Money,
  OrderRow,
  RankRow,
  SeoBlock,
  SourceId,
  SourceState,
} from "./types";

export interface PlatformDay {
  clicks: number;
  date: string;
  impressions: number;
  spend: number;
}

export interface PlatformRead {
  currency: string | null;
  daily: PlatformDay[];
  detail: string;
  pmaxSpend: number;
  shoppingSpend: number;
  state: SourceState;
}

export interface AttributedOrder {
  amount: number;
  channel: AdsChannel;
  createdAt: string;
  currency: string;
  date: string;
  name: string;
  tag: string;
}

export interface OrdersRead {
  current: AttributedOrder[];
  previousOrganicRevenue: number | null;
  state: SourceState;
}

export interface SearchRead {
  clicks: number;
  ctr: number;
  daily: { clicks: number; date: string }[];
  pages: RankRow[];
  position: number;
  previousClicks: number | null;
  previousPosition: number | null;
  queries: RankRow[];
  state: SourceState;
}

export interface SessionsRead {
  previous: number | null;
  state: SourceState;
  value: number | null;
}

export interface BingRead {
  clicks: number | null;
  impressions: number | null;
  state: SourceState;
}

export interface FxRead {
  /** GBP to USD by date. Missing days fall back to the latest earlier rate. */
  rates: Record<string, number>;
  state: SourceState;
}

export interface AssembleInput {
  bing: BingRead;
  fetchedAt: string;
  fx: FxRead;
  ga4: SessionsRead;
  google: PlatformRead;
  meta: PlatformRead;
  orders: OrdersRead;
  range: AdsRange;
  search: SearchRead;
  shopifySearch: SessionsRead;
  window: AdsWindow;
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function change(current: number, previous: number | null): number | null {
  if (previous === null || previous === 0) return null;
  return (current - previous) / previous;
}

function rateOn(rates: Record<string, number>, date: string): number | null {
  const dates = Object.keys(rates).sort();
  let found: number | null = null;
  for (const day of dates) {
    if (day <= date) found = rates[day] ?? found;
    else break;
  }
  return found ?? (dates[0] ? (rates[dates[0]] ?? null) : null);
}

function money(amount: number, currency: string): Money {
  return { amount, currency };
}

function ordersFor(orders: AttributedOrder[], channel: AdsChannel) {
  return orders.filter((order) => order.channel === channel);
}

function revenueOf(orders: AttributedOrder[], currency: string): number | null {
  if (orders.some((order) => order.currency !== currency)) return null;
  return sum(orders.map((order) => order.amount));
}

function metric(state: SourceState, value: number | null, previous: number | null): CountMetric {
  if (state !== "live" || value === null) return { change: null, state, value: null };
  return { change: change(value, previous), state, value };
}

function platformSpend(read: PlatformRead, rates: Record<string, number>, dates: string[]) {
  const currency = read.currency ?? "USD";
  const inWindow = read.daily.filter((day) => dates.includes(day.date));
  const native = sum(inWindow.map((day) => day.spend));
  const clicks = sum(inWindow.map((day) => day.clicks));
  const impressions = sum(inWindow.map((day) => day.impressions));
  if (read.state !== "live") {
    return { clicks: null, currency, impressions: null, native: null, usd: null };
  }
  if (currency === "USD") return { clicks, currency, impressions, native, usd: native };
  const converted = inWindow.every((day) => rateOn(rates, day.date) !== null);
  if (!converted) return { clicks, currency, impressions, native, usd: null };
  const usd = sum(inWindow.map((day) => day.spend * (rateOn(rates, day.date) as number)));
  return { clicks, currency, impressions, native, usd };
}

function channelRow(input: {
  clicks: number | null;
  conversions: number | null;
  cost: Money | null;
  ctr: number | null;
  id: ChannelRow["id"];
  pmaxSpend: number | null;
  revenue: Money | null;
  shoppingSpend: number | null;
  spend: Money | null;
  spendUsd: number | null;
  state: ChannelRow["state"];
}): ChannelRow {
  const { cost, ...rest } = input;
  return { ...rest, costPerConversion: cost };
}

function modeFor(sources: { state: SourceState }[]): AdsMode {
  const live = sources.filter((source) => source.state === "live").length;
  if (live === sources.length) return "live";
  if (live === 0) return "partial";
  return "partial";
}

export function assembleAds(input: AssembleInput): AdsDashboard {
  const dates = eachDate(input.window.start, input.window.end);
  const lagFrom = addDays(input.window.end, -2);
  const orders = input.orders.state === "live" ? input.orders.current : [];
  const currency = orders.find((order) => order.currency)?.currency ?? "USD";
  const meta = platformSpend(input.meta, input.fx.rates, dates);
  const google = platformSpend(input.google, input.fx.rates, dates);
  const byChannel = {
    direct: ordersFor(orders, "direct"),
    google: ordersFor(orders, "google"),
    meta: ordersFor(orders, "meta"),
    organic: ordersFor(orders, "organic"),
    unrecorded: ordersFor(orders, "unrecorded"),
  };
  const ordersLive = input.orders.state === "live";
  const revenue = ordersLive ? revenueOf(orders, currency) : null;
  const channelAmount = (rows: AttributedOrder[]) =>
    ordersLive ? revenueOf(rows, currency) : null;
  const organicRevenue = channelAmount(byChannel.organic);

  const spendLines: Money[] = [];
  if (meta.native !== null && meta.currency !== "USD")
    spendLines.push(money(meta.native, meta.currency));
  if (google.native !== null) spendLines.push(money(google.native, google.currency));
  const spendKnown = meta.usd !== null && google.usd !== null;
  const spendUsd = spendKnown ? (meta.usd ?? 0) + (google.usd ?? 0) : null;
  const roas = spendUsd && spendUsd > 0 && revenue !== null ? revenue / spendUsd : null;

  const metaRevenue = channelAmount(byChannel.meta);
  const googleRevenue = channelAmount(byChannel.google);
  const directRevenue = channelAmount(byChannel.direct);

  const channels: ChannelRow[] = [
    channelRow({
      clicks: meta.clicks,
      conversions: input.orders.state === "live" ? byChannel.meta.length : null,
      cost:
        meta.native !== null && byChannel.meta.length > 0
          ? money(meta.native / byChannel.meta.length, meta.currency)
          : null,
      ctr: meta.clicks !== null && meta.impressions ? meta.clicks / meta.impressions : null,
      id: "meta",
      pmaxSpend: null,
      revenue: metaRevenue === null ? null : money(metaRevenue, currency),
      shoppingSpend: null,
      spend: meta.native === null ? null : money(meta.native, meta.currency),
      spendUsd: meta.usd,
      state: input.meta.state,
    }),
    channelRow({
      clicks: google.clicks,
      conversions: input.orders.state === "live" ? byChannel.google.length : null,
      cost:
        google.native !== null && byChannel.google.length > 0
          ? money(google.native / byChannel.google.length, google.currency)
          : null,
      ctr: google.clicks !== null && google.impressions ? google.clicks / google.impressions : null,
      id: "google",
      pmaxSpend: input.google.state === "live" ? input.google.pmaxSpend : null,
      revenue: googleRevenue === null ? null : money(googleRevenue, currency),
      shoppingSpend: input.google.state === "live" ? input.google.shoppingSpend : null,
      spend: google.native === null ? null : money(google.native, google.currency),
      spendUsd: google.usd,
      state: input.google.state,
    }),
    channelRow({
      clicks: null,
      conversions: input.orders.state === "live" ? byChannel.direct.length : null,
      cost: null,
      ctr: null,
      id: "direct",
      pmaxSpend: null,
      revenue: directRevenue === null ? null : money(directRevenue, currency),
      shoppingSpend: null,
      spend: input.orders.state === "live" ? money(0, currency) : null,
      spendUsd: input.orders.state === "live" ? 0 : null,
      state: input.orders.state === "live" ? "live" : input.orders.state,
    }),
    channelRow({
      clicks: input.search.state === "live" ? input.search.clicks : null,
      conversions: input.orders.state === "live" ? byChannel.organic.length : null,
      cost: null,
      ctr: input.search.state === "live" ? input.search.ctr : null,
      id: "organic",
      pmaxSpend: null,
      revenue: organicRevenue === null ? null : money(organicRevenue, currency),
      shoppingSpend: null,
      spend: null,
      spendUsd: null,
      state: "na",
    }),
  ];

  const searchByDay = new Map(input.search.daily.map((day) => [day.date, day.clicks]));
  const metaByDay = new Map(input.meta.daily.map((day) => [day.date, day]));
  const googleByDay = new Map(input.google.daily.map((day) => [day.date, day]));
  const chartCurrency = google.currency === "USD" || input.google.state !== "live" ? "USD" : null;
  const days: DayPoint[] = dates.map((date) => {
    const dayOrders = orders.filter((order) => order.date === date);
    const dayRevenue = revenueOf(dayOrders, currency);
    const dayOrganic = revenueOf(ordersFor(dayOrders, "organic"), currency);
    const metaDay = metaByDay.get(date);
    const googleDay = googleByDay.get(date);
    const metaUsd =
      input.meta.state === "live" && metaDay
        ? meta.currency === "USD"
          ? metaDay.spend
          : rateOn(input.fx.rates, date) === null
            ? null
            : metaDay.spend * (rateOn(input.fx.rates, date) as number)
        : input.meta.state === "live"
          ? 0
          : null;
    return {
      date,
      googleSpend:
        input.google.state === "live" && google.currency === "USD" ? (googleDay?.spend ?? 0) : null,
      metaSpend: metaUsd,
      organicRevenue: input.orders.state === "live" ? dayOrganic : null,
      revenue: input.orders.state === "live" ? dayRevenue : null,
      searchClicks: input.search.state === "live" ? (searchByDay.get(date) ?? 0) : null,
      searchLag: date >= lagFrom,
    };
  });

  const googleClicks = google.clicks ?? 0;
  const googleCpc =
    google.native !== null && googleClicks > 0 ? google.native / googleClicks : null;
  const paidEquivalent =
    input.search.state === "live" && googleCpc !== null
      ? money(input.search.clicks * googleCpc, google.currency)
      : null;

  const seo: SeoBlock = {
    bingClicks: input.bing.state === "live" ? input.bing.clicks : null,
    bingImpressions: input.bing.state === "live" ? input.bing.impressions : null,
    bingState: input.bing.state,
    clicks: metric(
      input.search.state,
      input.search.state === "live" ? input.search.clicks : null,
      input.search.previousClicks,
    ),
    pages: input.search.state === "live" ? input.search.pages : [],
    paidEquivalent,
    position:
      input.search.state === "live"
        ? {
            delta:
              input.search.previousPosition === null
                ? null
                : input.search.position - input.search.previousPosition,
            state: input.search.state,
            value: input.search.position,
          }
        : { delta: null, state: input.search.state, value: null },
    queries: input.search.state === "live" ? input.search.queries : [],
    revenue: {
      amount: organicRevenue,
      change:
        organicRevenue === null || input.orders.state !== "live"
          ? null
          : change(organicRevenue, input.orders.previousOrganicRevenue),
      currency,
      state: input.orders.state,
    },
    sessions: metric(input.ga4.state, input.ga4.value, input.ga4.previous),
    shopifySearchSessions: input.shopifySearch.state === "live" ? input.shopifySearch.value : null,
  };

  const sources: { id: SourceId; state: SourceState }[] = [
    { id: "orders", state: input.orders.state },
    { id: "meta", state: input.meta.state },
    { id: "google", state: input.google.state },
    { id: "gsc", state: input.search.state },
    { id: "ga4", state: input.ga4.state },
    { id: "bing", state: input.bing.state },
    { id: "fx", state: input.meta.currency === "GBP" ? input.fx.state : "live" },
    { id: "shopify-search", state: input.shopifySearch.state },
  ];

  const fxRate = input.meta.currency === "GBP" ? rateOn(input.fx.rates, input.window.end) : null;
  const feed = [...orders].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 8);

  return {
    channels,
    chartCurrency: chartCurrency === "USD" ? "USD" : null,
    days,
    end: input.window.end,
    fetchedAt: input.fetchedAt,
    fxRate,
    mode: modeFor(
      sources.filter(
        (source) =>
          source.id === "orders" ||
          source.id === "meta" ||
          source.id === "google" ||
          source.id === "gsc",
      ),
    ),
    orderCount: input.orders.state === "live" ? orders.length : null,
    orders: feed.map((order) => ({
      amount: money(order.amount, order.currency),
      channel: order.channel,
      createdAt: order.createdAt,
      date: order.date,
      name: order.name.replace(/^#/, ""),
      tag: order.tag,
    })),
    range: input.range,
    rankings: input.search.state === "live" ? input.search.queries.slice(0, 8) : [],
    revenue: revenue === null ? null : money(revenue, currency),
    roas,
    seo,
    sources,
    spendLines,
    spendUsd,
    start: input.window.start,
    unavailableDetail: null,
  };
}
