import { assembleAds, type PlatformDay, type PlatformRead } from "@/lib/ads/assemble";
import { classifyAttribution, type VisitHint } from "@/lib/ads/attribution";
import { addDays, adsWindow, isoDate, rangeDays, shopDate } from "@/lib/ads/dates";
import type { AdsPayload, AdsRange, SourceState } from "@/lib/ads/types";
import { getUsdRates } from "@/lib/creators/earnings";
import { getAdminToken } from "@/lib/sales/server";
import { fetchSearchBreakdown, searchConsoleAccessToken } from "@/lib/search-console/server";

const API_VERSION = "2025-01";
const ORDER_PAGES = 40;

const SAVED_KEYS = new Set([
  "_fbclid",
  "_ft_utm_campaign",
  "_ft_utm_content",
  "_ft_utm_medium",
  "_ft_utm_source",
  "_ft_utm_term",
  "_gbraid",
  "_gclid",
  "_utm_campaign",
  "_utm_content",
  "_utm_medium",
  "_utm_source",
  "_utm_term",
  "_wbraid",
]);

const CLICK_KEYS = new Set(["_fbclid", "_gbraid", "_gclid", "_wbraid"]);

interface ShopifyOrderNode {
  createdAt: string;
  currentTotalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
  customAttributes: { key: string; value: string }[];
  customerJourneySummary?: {
    lastVisit?: {
      referrerUrl?: string | null;
      sourceType?: string | null;
      utmParameters?: {
        campaign?: string | null;
        content?: string | null;
        medium?: string | null;
        source?: string | null;
      } | null;
    } | null;
  } | null;
  name: string;
}

function emptyPlatform(state: SourceState): PlatformRead {
  return { currency: null, daily: [], detail: "", pmaxSpend: 0, shoppingSpend: 0, state };
}

function savedAttributes(attributes: { key: string; value: string }[]) {
  const kept: { key: string; value: string }[] = [];
  for (const attribute of attributes) {
    if (!SAVED_KEYS.has(attribute.key) || !attribute.value) continue;
    kept.push({
      key: attribute.key,
      value: CLICK_KEYS.has(attribute.key) ? "1" : attribute.value.slice(0, 80),
    });
  }
  return kept;
}

function hostOf(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new URL(value).host;
  } catch {
    return null;
  }
}

function visitOf(node: ShopifyOrderNode): VisitHint | null {
  const visit = node.customerJourneySummary?.lastVisit;
  if (!visit) return null;
  const utm = visit.utmParameters;
  return {
    referrerHost: hostOf(visit.referrerUrl),
    sourceType: visit.sourceType ?? null,
    utmCampaign: utm?.campaign ?? null,
    utmContent: utm?.content ?? null,
    utmMedium: utm?.medium ?? null,
    utmSource: utm?.source ?? null,
  };
}

async function adminGraphql<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T | null> {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  if (!domain) return null;
  const token = await getAdminToken(domain);
  if (!token) return null;
  const response = await fetch(`https://${domain}/admin/api/${API_VERSION}/graphql.json`, {
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    method: "POST",
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { data?: T; errors?: unknown };
  if (!json.data) return null;
  return json.data;
}

async function readOrders(start: string, end: string, previousStart: string) {
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const configured = Boolean(
    domain && process.env.SHOPIFY_ADMIN_CLIENT_ID && process.env.SHOPIFY_ADMIN_CLIENT_SECRET,
  );
  if (!configured) {
    return { current: [], previousOrganicRevenue: null, state: "not-configured" as const };
  }
  const queryWithoutVisit = `query AdsOrders($cursor: String, $search: String!) {
    shop { ianaTimezone }
    orders(first: 50, after: $cursor, query: $search, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        createdAt
        currentTotalPriceSet { shopMoney { amount currencyCode } }
        customAttributes { key value }
      }
    }
  }`;
  const query = `query AdsOrders($cursor: String, $search: String!) {
    shop { ianaTimezone }
    orders(first: 50, after: $cursor, query: $search, sortKey: CREATED_AT) {
      pageInfo { hasNextPage endCursor }
      nodes {
        name
        createdAt
        currentTotalPriceSet { shopMoney { amount currencyCode } }
        customAttributes { key value }
        customerJourneySummary {
          lastVisit { sourceType referrerUrl utmParameters { source medium campaign content } }
        }
      }
    }
  }`;
  const search = `created_at:>='${addDays(previousStart, -2)}' -status:cancelled`;
  const nodes: ShopifyOrderNode[] = [];
  let timeZone = "America/New_York";
  let cursor: string | null = null;
  let activeQuery = query;
  try {
    for (let page = 0; page < ORDER_PAGES; page++) {
      const data: {
        orders: {
          nodes: ShopifyOrderNode[];
          pageInfo: { endCursor: string | null; hasNextPage: boolean };
        };
        shop: { ianaTimezone: string };
      } | null = await adminGraphql(activeQuery, { cursor, search });
      if (!data && page === 0 && activeQuery === query) {
        activeQuery = queryWithoutVisit;
        continue;
      }
      if (!data) return { current: [], previousOrganicRevenue: null, state: "error" as const };
      timeZone = data.shop.ianaTimezone || timeZone;
      nodes.push(...data.orders.nodes);
      if (!data.orders.pageInfo.hasNextPage) break;
      cursor = data.orders.pageInfo.endCursor;
    }
  } catch {
    return { current: [], previousOrganicRevenue: null, state: "error" as const };
  }

  const current = [];
  let previousOrganic = 0;
  let previousCurrency: string | null = null;
  let mixedPrevious = false;
  for (const node of nodes) {
    const date = shopDate(new Date(node.createdAt), timeZone);
    if (date < previousStart || date > end) continue;
    const amount = Number(node.currentTotalPriceSet.shopMoney.amount);
    const orderCurrency = node.currentTotalPriceSet.shopMoney.currencyCode;
    const classified = classifyAttribution({
      attributes: savedAttributes(node.customAttributes),
      visit: visitOf(node),
    });
    if (date < start) {
      if (classified.channel === "organic") {
        if (previousCurrency && previousCurrency !== orderCurrency) mixedPrevious = true;
        previousCurrency = orderCurrency;
        previousOrganic += Number.isFinite(amount) ? amount : 0;
      }
      continue;
    }
    if (!Number.isFinite(amount)) continue;
    current.push({
      amount,
      channel: classified.channel,
      createdAt: node.createdAt,
      currency: orderCurrency,
      date,
      name: node.name,
      tag: classified.tag,
    });
  }
  return {
    current,
    previousOrganicRevenue: mixedPrevious ? null : previousOrganic,
    state: "live" as const,
  };
}

async function readShopifySearch(start: string, end: string) {
  if (!isoDate(start) || !isoDate(end))
    return { previous: null, state: "error" as const, value: null };
  const shopifyql = `FROM sessions SHOW sessions WHERE human_or_bot_session = 'human' AND referrer_source = 'search' SINCE ${start} UNTIL ${end}`;
  const query = `query { shopifyqlQuery(query: ${JSON.stringify(shopifyql)}) { parseErrors tableData { rows } } }`;
  try {
    const data = await adminGraphql<{
      shopifyqlQuery: {
        parseErrors: string[];
        tableData: { rows: Record<string, string>[] } | null;
      };
    }>(query);
    if (!data) return { previous: null, state: "not-configured" as const, value: null };
    if (data.shopifyqlQuery.parseErrors.length > 0 || !data.shopifyqlQuery.tableData) {
      return { previous: null, state: "error" as const, value: null };
    }
    const row = data.shopifyqlQuery.tableData.rows[0];
    const value = row ? Number(row.sessions) : 0;
    return { previous: null, state: "live" as const, value: Number.isFinite(value) ? value : 0 };
  } catch {
    return { previous: null, state: "error" as const, value: null };
  }
}

async function readMeta(start: string, end: string): Promise<PlatformRead> {
  const token = process.env.META_ADS_ACCESS_TOKEN?.trim();
  const account = process.env.META_AD_ACCOUNT_ID?.trim();
  if (!token || !account || !isoDate(start) || !isoDate(end))
    return emptyPlatform(token || account ? "error" : "not-configured");
  const act = account.startsWith("act_") ? account : `act_${account}`;
  const headers = { authorization: `Bearer ${token}` };
  try {
    const accountResponse = await fetch(`https://graph.facebook.com/v27.0/${act}?fields=currency`, {
      cache: "no-store",
      headers,
    });
    if (!accountResponse.ok) return emptyPlatform("error");
    const accountJson = (await accountResponse.json()) as { currency?: string };
    const daily: PlatformDay[] = [];
    let next: string | null =
      `https://graph.facebook.com/v27.0/${act}/insights?fields=spend,clicks,impressions,date_start&time_increment=1&limit=100&time_range=${encodeURIComponent(JSON.stringify({ since: start, until: end }))}`;
    for (let page = 0; page < 5 && next; page++) {
      const response = await fetch(next, { cache: "no-store", headers });
      if (!response.ok) return emptyPlatform("error");
      const json = (await response.json()) as {
        data?: { clicks?: string; date_start?: string; impressions?: string; spend?: string }[];
        paging?: { next?: string };
      };
      for (const row of json.data ?? []) {
        if (!row.date_start) continue;
        daily.push({
          clicks: Number(row.clicks) || 0,
          date: row.date_start,
          impressions: Number(row.impressions) || 0,
          spend: Number(row.spend) || 0,
        });
      }
      next = json.paging?.next ?? null;
    }
    return {
      currency: accountJson.currency ?? "GBP",
      daily,
      detail: "",
      pmaxSpend: 0,
      shoppingSpend: 0,
      state: "live",
    };
  } catch {
    return emptyPlatform("error");
  }
}

async function googleAccessToken(): Promise<string | null> {
  const clientId = process.env.GOOGLE_ADS_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET?.trim();
  const refresh = process.env.GOOGLE_ADS_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refresh) return null;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: refresh,
    }),
    cache: "no-store",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    method: "POST",
  });
  if (!response.ok) return null;
  const json = (await response.json()) as { access_token?: string };
  return json.access_token ?? null;
}

async function readGoogle(start: string, end: string): Promise<PlatformRead> {
  const developer = process.env.GOOGLE_ADS_DEVELOPER_TOKEN?.trim();
  const customer = process.env.GOOGLE_ADS_CUSTOMER_ID?.trim().replaceAll("-", "");
  const login = process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID?.trim().replaceAll("-", "");
  if (!developer || !customer || !process.env.GOOGLE_ADS_REFRESH_TOKEN?.trim())
    return emptyPlatform("not-configured");
  if (!/^\d{10}$/.test(customer) || !isoDate(start) || !isoDate(end)) return emptyPlatform("error");
  const access = await googleAccessToken();
  if (!access) return emptyPlatform("error");
  const headers: Record<string, string> = {
    authorization: `Bearer ${access}`,
    "content-type": "application/json",
    "developer-token": developer,
  };
  if (login) headers["login-customer-id"] = login;
  const daily = new Map<string, PlatformDay>();
  let pmaxSpend = 0;
  let shoppingSpend = 0;
  let currency: string | null = null;
  let pageToken = "";
  try {
    for (let page = 0; page < 10; page++) {
      const response = await fetch(
        `https://googleads.googleapis.com/v26/customers/${customer}/googleAds:search`,
        {
          body: JSON.stringify({
            pageToken: pageToken || undefined,
            query: `SELECT customer.currency_code, segments.date, campaign.advertising_channel_type, metrics.cost_micros, metrics.clicks, metrics.impressions FROM campaign WHERE segments.date BETWEEN '${start}' AND '${end}'`,
          }),
          cache: "no-store",
          headers,
          method: "POST",
        },
      );
      if (!response.ok) return emptyPlatform("error");
      const json = (await response.json()) as {
        nextPageToken?: string;
        results?: {
          campaign?: { advertisingChannelType?: string };
          customer?: { currencyCode?: string };
          metrics?: { clicks?: string; costMicros?: string; impressions?: string };
          segments?: { date?: string };
        }[];
      };
      for (const row of json.results ?? []) {
        const date = row.segments?.date;
        if (!date) continue;
        currency = row.customer?.currencyCode ?? currency;
        const spend = Number(row.metrics?.costMicros ?? 0) / 1_000_000;
        const clicks = Number(row.metrics?.clicks ?? 0);
        const impressions = Number(row.metrics?.impressions ?? 0);
        const current = daily.get(date) ?? { clicks: 0, date, impressions: 0, spend: 0 };
        current.clicks += clicks;
        current.impressions += impressions;
        current.spend += spend;
        daily.set(date, current);
        const kind = row.campaign?.advertisingChannelType;
        if (kind === "PERFORMANCE_MAX") pmaxSpend += spend;
        if (kind === "SHOPPING") shoppingSpend += spend;
      }
      if (!json.nextPageToken) break;
      pageToken = json.nextPageToken;
    }
  } catch {
    return emptyPlatform("error");
  }
  return {
    currency: currency ?? "USD",
    daily: [...daily.values()],
    detail: "",
    pmaxSpend,
    shoppingSpend,
    state: "live",
  };
}

async function readBing(start: string, end: string) {
  const key = process.env.BING_WEBMASTER_API_KEY?.trim();
  if (!key) return { clicks: null, impressions: null, state: "not-configured" as const };
  try {
    const url = new URL("https://ssl.bing.com/webmaster/api.svc/json/GetRankAndTrafficStats");
    url.searchParams.set("siteUrl", "https://shirtat.co/");
    url.searchParams.set("apikey", key);
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return { clicks: null, impressions: null, state: "error" as const };
    const json = (await response.json()) as {
      d?: { Clicks?: number; Date?: string; Impressions?: number }[];
    };
    let clicks = 0;
    let impressions = 0;
    for (const row of json.d ?? []) {
      const match = /\/Date\((\d+)/.exec(row.Date ?? "");
      const date = match?.[1] ? new Date(Number(match[1])).toISOString().slice(0, 10) : "";
      if (date < start || date > end) continue;
      clicks += row.Clicks ?? 0;
      impressions += row.Impressions ?? 0;
    }
    return { clicks, impressions, state: "live" as const };
  } catch {
    return { clicks: null, impressions: null, state: "error" as const };
  }
}

async function readGa4(
  current: { end: string; start: string },
  previous: { end: string; start: string },
) {
  const property = process.env.GA4_PROPERTY_ID?.trim().replace(/^properties\//, "");
  if (!property) return { previous: null, state: "not-configured" as const, value: null };
  try {
    const token = await searchConsoleAccessToken(AbortSignal.timeout(20_000));
    if (!token) return { previous: null, state: "not-configured" as const, value: null };
    const response = await fetch(
      `https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`,
      {
        body: JSON.stringify({
          dateRanges: [
            { endDate: current.end, startDate: current.start },
            { endDate: previous.end, startDate: previous.start },
          ],
          dimensionFilter: {
            filter: {
              fieldName: "sessionDefaultChannelGroup",
              stringFilter: { matchType: "EXACT", value: "Organic Search" },
            },
          },
          dimensions: [{ name: "dateRange" }],
          metrics: [{ name: "sessions" }],
        }),
        cache: "no-store",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        method: "POST",
      },
    );
    if (!response.ok) return { previous: null, state: "error" as const, value: null };
    const json = (await response.json()) as {
      rows?: { dimensionValues?: { value?: string }[]; metricValues?: { value?: string }[] }[];
    };
    let value = 0;
    let prior = 0;
    for (const row of json.rows ?? []) {
      const range = row.dimensionValues?.[0]?.value;
      const sessions = Number(row.metricValues?.[0]?.value ?? 0);
      if (range === "date_range_0") value = sessions;
      if (range === "date_range_1") prior = sessions;
    }
    return { previous: prior, state: "live" as const, value };
  } catch {
    return { previous: null, state: "error" as const, value: null };
  }
}

async function readFx(currency: string | null, start: string, end: string) {
  if (currency !== "GBP") return { rates: {}, state: "live" as const };
  try {
    const rates = await getUsdRates("GBP", start, end);
    if (rates.size === 0) return { rates: {}, state: "error" as const };
    return { rates: Object.fromEntries(rates), state: "live" as const };
  } catch {
    return { rates: {}, state: "error" as const };
  }
}

function searchState(state: "error" | "no-data" | "not-connected" | "ok"): SourceState {
  if (state === "not-connected") return "not-configured";
  if (state === "error") return "error";
  return "live";
}

function rankRows(rows: { clicks: number; impressions: number; key: string; position: number }[]) {
  return rows.map((row) => {
    let key = row.key;
    try {
      key = new URL(row.key).pathname;
    } catch {
      key = row.key.slice(0, 160);
    }
    return { clicks: row.clicks, impressions: row.impressions, key, position: row.position };
  });
}

/** Owner-only, read-only performance for the signed admin API. */
export async function readAdsPerformance(range: AdsRange, now = new Date()): Promise<AdsPayload> {
  const days = rangeDays(range);
  const window = adsWindow(days, now);
  const previousWindow = { end: window.previousEnd, start: window.previousStart };
  const [orders, search, previousSearch, meta, google, bing, ga4, shopifySearch] =
    await Promise.all([
      readOrders(window.start, window.end, window.previousStart),
      fetchSearchBreakdown(window),
      fetchSearchBreakdown(previousWindow),
      readMeta(window.start, window.end),
      readGoogle(window.start, window.end),
      readBing(window.start, window.end),
      readGa4(window, previousWindow),
      readShopifySearch(window.start, window.end),
    ]);
  const fx = await readFx(meta.currency, window.start, window.end);
  const dashboard = assembleAds({
    bing,
    fetchedAt: now.toISOString(),
    fx,
    ga4,
    google,
    meta,
    orders,
    range,
    search: {
      clicks: search.clicks,
      ctr: search.ctr,
      daily: search.daily.map((day) => ({ clicks: day.clicks, date: day.date })),
      pages: rankRows(search.pages),
      position: search.position,
      previousClicks:
        previousSearch.state === "ok" || previousSearch.state === "no-data"
          ? previousSearch.clicks
          : null,
      previousPosition:
        previousSearch.state === "ok" || previousSearch.state === "no-data"
          ? previousSearch.position
          : null,
      queries: rankRows(search.queries).map((row) => ({ ...row, key: row.key })),
      state: searchState(search.state),
    },
    shopifySearch,
    window,
  });
  return { dashboard, ok: true };
}
