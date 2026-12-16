import { GA_MEASUREMENT_ID, gaClientId, gaSessionId } from "@/lib/analytics";
import { shopifyGaItemId } from "@/lib/analytics/ga4-events";

const COLLECT_URL = "https://www.google-analytics.com/mp/collect";

export interface Ga4PurchaseItem {
  item_id?: string;
  item_name?: string;
  price?: number;
  quantity: number;
}

export interface Ga4PurchaseParams {
  currency?: string;
  items: Ga4PurchaseItem[];
  session_id?: number;
  shipping?: number;
  tax?: number;
  transaction_id: string;
  value?: number;
}

export interface Ga4PurchasePayload {
  client_id: string;
  events: Array<{ name: "purchase"; params: Ga4PurchaseParams }>;
}

export type Ga4PurchaseResult = "failed" | "sent" | "skipped" | "unconfigured";

export type Ga4EligibilityReason =
  | "customer-journey"
  | "needs-lookup"
  | "not-eligible"
  | "online-store"
  | "shop-app-url"
  | "shop-app-webview"
  | "shop-pay-landing"
  | "surface-checkout";

export interface Ga4Eligibility {
  reason: Ga4EligibilityReason;
  send: boolean;
}

export interface Ga4OrderSignals {
  journeyLandings: string[];
  shopPay: boolean;
}

export type Ga4OrderLookup = (order: unknown) => Promise<Ga4LookupResult>;

export type Ga4LookupResult = ({ status: "ok" } & Ga4OrderSignals) | { status: "unavailable" };

const ADMIN_API_VERSION = "2025-01";
const CHECKOUT_SURFACE = /(?:^|[?&#;\s(])surface=checkout(?:$|[&#;\s)])/i;
const SHOP_APP_WEBVIEW =
  /Shop App\/[\d.]+\/(?:iOS|Android)\/[^/\s)]+\/WebView\b|Shop App (?:iOS|Android) WebView/i;

const GA4_ORDER_SIGNALS = `query Ga4OrderSignals($id: ID!) {
  order(id: $id) {
    customerJourneySummary {
      firstVisit { landingPage }
      lastVisit { landingPage }
      moments(first: 50) {
        nodes { ... on CustomerVisit { landingPage } }
      }
    }
    transactions {
      kind
      status
      paymentDetails {
        __typename
        ... on CardPaymentDetails { wallet }
      }
    }
  }
}`;

// The Google & YouTube pixel does not run in the Shop app. A storefront landing still loads it.
export function isShopAppLanding(landingSite: string | null | undefined): boolean {
  const value = landingSite?.trim();
  if (!value) return false;
  const withScheme = /^[a-z][a-z\d+\-.]*:/i.test(value)
    ? value
    : `https://${value.replace(/^\/\//, "")}`;
  try {
    return new URL(withScheme).hostname.toLowerCase() === "shop.app";
  } catch {
    return false;
  }
}

export function ga4PurchasePayload(order: unknown): Ga4PurchasePayload | null {
  if (!isRecord(order)) return null;
  const transactionId = orderName(order);
  if (!transactionId) return null;
  const params: Ga4PurchaseParams = {
    items: purchaseItems(order),
    transaction_id: transactionId,
  };
  const currency = currencyCode(order.currency);
  const sessionId = sessionNumber(noteAttribute(order, "_ga_sid"));
  const shipping = shippingAmount(order);
  const tax = money(order.current_total_tax ?? order.total_tax);
  const value = purchaseValue(order, shipping, tax);
  if (currency) params.currency = currency;
  if (sessionId !== undefined) params.session_id = sessionId;
  if (shipping !== undefined) params.shipping = shipping;
  if (tax !== undefined) params.tax = tax;
  if (value !== undefined) params.value = value;
  return {
    client_id: gaClientId(noteAttribute(order, "_ga_cid")) ?? syntheticClientId(order),
    events: [{ name: "purchase", params }],
  };
}

export function ga4PurchaseEligibility(order: unknown, signals?: Ga4OrderSignals): Ga4Eligibility {
  if (!isRecord(order)) return { reason: "not-eligible", send: false };
  const landing = orderLandingSite(order);
  if (isShopAppLanding(landing)) return { reason: "shop-app-url", send: true };
  if (journeyPages(order, signals).some((page) => isShopAppLanding(page))) {
    return { reason: "customer-journey", send: true };
  }
  const browser = browserText(order);
  if (SHOP_APP_WEBVIEW.test(browser)) return { reason: "shop-app-webview", send: true };
  if (hasCheckoutSurface(order, browser)) return { reason: "surface-checkout", send: true };
  const pay = payState(order, signals);
  if (pay === "yes" && isEmptyOrRelativeLanding(landing)) {
    return { reason: "shop-pay-landing", send: true };
  }
  if (
    isEmptyOrRelativeLanding(landing) &&
    !signals &&
    (readJourney(order) === null || pay === "unknown")
  ) {
    return { reason: "needs-lookup", send: false };
  }
  if (!isEmptyOrRelativeLanding(landing)) return { reason: "online-store", send: false };
  return { reason: "not-eligible", send: false };
}

export function ga4SignalsFromAdmin(data: unknown): Ga4OrderSignals | null {
  if (!isRecord(data) || !("order" in data)) return null;
  if (data.order === null) return { journeyLandings: [], shopPay: false };
  if (!isRecord(data.order)) return null;
  return {
    journeyLandings: readJourney(data.order) ?? [],
    shopPay: shopPayKnown(data.order) === "yes",
  };
}

export async function notifyGa4Purchase(
  order: unknown,
  fetchImpl: typeof fetch = fetch,
  lookup: Ga4OrderLookup = lookupGa4OrderSignals,
): Promise<Ga4PurchaseResult> {
  try {
    let decision = ga4PurchaseEligibility(order);
    if (decision.reason === "needs-lookup") {
      const lookedUp = await lookup(order);
      if (lookedUp.status === "unavailable") {
        console.error("[ga4] purchase", "lookup");
        return "failed";
      }
      decision = ga4PurchaseEligibility(order, lookedUp);
      if (decision.reason === "needs-lookup") decision = { reason: "not-eligible", send: false };
    }
    if (!decision.send) {
      console.info(`[ga4] purchase skipped: ${decision.reason}`);
      return "skipped";
    }
    const secret = process.env.GA4_API_SECRET?.trim() ?? "";
    if (!secret) {
      console.warn("[ga4] purchase skipped: GA4_API_SECRET is unset");
      return "unconfigured";
    }
    const payload = ga4PurchasePayload(order);
    if (!payload) {
      console.info("[ga4] purchase skipped: not-eligible");
      return "skipped";
    }
    const endpoint = new URL(COLLECT_URL);
    endpoint.searchParams.set("measurement_id", GA_MEASUREMENT_ID);
    endpoint.searchParams.set("api_secret", secret);
    const response = await fetchImpl(endpoint, {
      body: JSON.stringify(payload),
      headers: { "content-type": "application/json" },
      method: "POST",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      console.error("[ga4] measurement protocol", response.status);
      return "failed";
    }
    console.info(`[ga4] purchase sent: ${decision.reason}`);
    return "sent";
  } catch (error) {
    console.error("[ga4] purchase", error instanceof Error ? error.name : "error");
    return "failed";
  }
}

// GA4 purchase value is merchandise revenue after discounts. Shipping and tax stay in their own fields.
function purchaseValue(
  order: Record<string, unknown>,
  shipping: number | undefined,
  tax: number | undefined,
): number | undefined {
  const subtotal = money(order.current_subtotal_price ?? order.subtotal_price);
  if (subtotal !== undefined) return subtotal;
  const total = money(order.current_total_price ?? order.total_price);
  if (total === undefined) return undefined;
  return money(Math.max(0, total - (tax ?? 0) - (shipping ?? 0)));
}

async function lookupGa4OrderSignals(order: unknown): Promise<Ga4LookupResult> {
  const id = orderGid(order);
  const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN?.trim() ?? "";
  if (!id || !domain) return { status: "unavailable" };
  try {
    const { getAdminToken } = await import("@/lib/sales/server");
    const token = await getAdminToken(domain);
    if (!token) return { status: "unavailable" };
    const response = await fetch(`https://${domain}/admin/api/${ADMIN_API_VERSION}/graphql.json`, {
      body: JSON.stringify({ query: GA4_ORDER_SIGNALS, variables: { id } }),
      cache: "no-store",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
      method: "POST",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return { status: "unavailable" };
    const json = (await response.json()) as { data?: unknown; errors?: unknown };
    if (json.errors || !json.data) return { status: "unavailable" };
    const signals = ga4SignalsFromAdmin(json.data);
    return signals ? { ...signals, status: "ok" } : { status: "unavailable" };
  } catch {
    return { status: "unavailable" };
  }
}

function orderGid(order: unknown): string | null {
  if (!isRecord(order)) return null;
  if (typeof order.admin_graphql_api_id === "string") {
    const gid = order.admin_graphql_api_id.trim();
    if (/^gid:\/\/shopify\/Order\/\d+$/.test(gid)) return gid;
  }
  const raw =
    typeof order.id === "number" && Number.isFinite(order.id)
      ? String(Math.trunc(order.id))
      : typeof order.id === "string"
        ? order.id.trim()
        : "";
  return /^\d+$/.test(raw) ? `gid://shopify/Order/${raw}` : null;
}

function journeyPages(order: Record<string, unknown>, signals?: Ga4OrderSignals): string[] {
  const own = readJourney(order);
  if (!signals) return own ?? [];
  return [...(own ?? []), ...signals.journeyLandings];
}

function readJourney(order: Record<string, unknown>): string[] | null {
  const hasJourney =
    "customerJourneySummary" in order || "customer_journey_summary" in order || "visits" in order;
  if (!hasJourney) return null;
  const summary =
    recordOf(order.customerJourneySummary) ?? recordOf(order.customer_journey_summary);
  const pages: string[] = [];
  if (summary) {
    pushLanding(pages, summary.firstVisit ?? summary.first_visit);
    pushLanding(pages, summary.lastVisit ?? summary.last_visit);
    const moments = summary.moments;
    const nodes = isRecord(moments)
      ? Array.isArray(moments.nodes)
        ? moments.nodes
        : Array.isArray(moments.edges)
          ? moments.edges.map((edge) => (isRecord(edge) ? edge.node : null))
          : []
      : Array.isArray(moments)
        ? moments
        : [];
    for (const node of nodes) pushLanding(pages, node);
  }
  if (Array.isArray(order.visits)) {
    for (const visit of order.visits) pushLanding(pages, visit);
  }
  return pages;
}

function pushLanding(pages: string[], visit: unknown) {
  if (!isRecord(visit)) return;
  const landing = firstString(visit.landingPage, visit.landing_page, visit.landing_site);
  if (landing) pages.push(landing);
}

function payState(
  order: Record<string, unknown>,
  signals?: Ga4OrderSignals,
): "no" | "unknown" | "yes" {
  const own = shopPayKnown(order);
  if (own === "yes") return "yes";
  if (!signals) return own;
  return signals.shopPay ? "yes" : "no";
}

function shopPayKnown(order: Record<string, unknown>): "no" | "unknown" | "yes" {
  if (orderIsShopPay(order)) return "yes";
  return Array.isArray(order.transactions) ? "no" : "unknown";
}

function orderIsShopPay(order: Record<string, unknown>): boolean {
  if (Array.isArray(order.payment_gateway_names)) {
    for (const gateway of order.payment_gateway_names) {
      if (typeof gateway === "string" && gatewayIsShopPay(gateway)) return true;
    }
  }
  if (typeof order.gateway === "string" && gatewayIsShopPay(order.gateway)) return true;
  for (const url of orderUrls(order)) {
    if (/(?:[?&#])(?:payment=shop_pay|wallet=shopify_pay)(?:$|[&#])/i.test(url)) return true;
  }
  if (!Array.isArray(order.transactions)) return false;
  for (const transaction of order.transactions) {
    if (!isRecord(transaction)) continue;
    const kind = typeof transaction.kind === "string" ? transaction.kind.toLowerCase() : "sale";
    if (kind === "refund" || kind === "void") continue;
    const status =
      typeof transaction.status === "string" ? transaction.status.toLowerCase() : "success";
    if (status !== "success" && status !== "pending") continue;
    if (typeof transaction.gateway === "string" && gatewayIsShopPay(transaction.gateway))
      return true;
    const details = recordOf(transaction.payment_details) ?? recordOf(transaction.paymentDetails);
    if (!details) continue;
    if (details.__typename === "ShopPayInstallmentsPaymentDetails") return true;
    if (
      walletIsShopPay(details.wallet) ||
      walletIsShopPay(details.credit_card_wallet) ||
      walletIsShopPay(details.creditCardWallet)
    ) {
      return true;
    }
  }
  return false;
}

function gatewayIsShopPay(value: string): boolean {
  const gateway = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return (
    gateway === "shop_pay" || gateway === "shopify_pay" || gateway === "shopify_pay_installments"
  );
}

function walletIsShopPay(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const wallet = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  return wallet === "shop_pay" || wallet === "shopify_pay";
}

function isEmptyOrRelativeLanding(landing: string | null): boolean {
  if (!landing) return true;
  if (isShopAppLanding(landing)) return false;
  if (/^[a-z][a-z\d+\-.]*:/i.test(landing) || landing.startsWith("//")) return false;
  return landing.startsWith("/");
}

function hasCheckoutSurface(order: Record<string, unknown>, browser: string): boolean {
  if (CHECKOUT_SURFACE.test(browser)) return true;
  return orderUrls(order).some((url) => CHECKOUT_SURFACE.test(url));
}

function browserText(order: Record<string, unknown>): string {
  const details = recordOf(order.client_details) ?? recordOf(order.clientDetails);
  return [
    details?.user_agent,
    details?.userAgent,
    details?.browser_info,
    details?.browserInfo,
    order.user_agent,
    order.userAgent,
    order.browser_info,
    order.browserInfo,
  ]
    .filter((part) => typeof part === "string")
    .join(" ");
}

function orderUrls(order: Record<string, unknown>): string[] {
  const urls: string[] = [];
  for (const key of ["landing_site", "landing_site_ref", "referring_site", "source_url"]) {
    if (typeof order[key] === "string") urls.push(order[key]);
  }
  return urls;
}

function recordOf(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null;
}

function orderLandingSite(order: unknown): string | null {
  if (!isRecord(order) || typeof order.landing_site !== "string") return null;
  return order.landing_site;
}

// Order name with one leading # removed, for example #A-1016 becomes A-1016.
function orderName(order: Record<string, unknown>): string | null {
  if (typeof order.name !== "string") return null;
  const name = order.name.trim().replace(/^#/, "");
  return name ? name.slice(0, 128) : null;
}

function syntheticClientId(order: Record<string, unknown>): string {
  const raw =
    typeof order.id === "number" && Number.isFinite(order.id)
      ? String(Math.trunc(order.id))
      : typeof order.id === "string"
        ? order.id
        : typeof order.admin_graphql_api_id === "string"
          ? order.admin_graphql_api_id
          : "";
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "") || "0";
  return `0.${digits}`;
}

function sessionNumber(value: string | null): number | undefined {
  const session = gaSessionId(value);
  if (!session) return undefined;
  const numeric = Number(session);
  return Number.isSafeInteger(numeric) && numeric > 0 ? numeric : undefined;
}

function purchaseItems(order: Record<string, unknown>): Ga4PurchaseItem[] {
  if (!Array.isArray(order.line_items)) return [];
  const items: Ga4PurchaseItem[] = [];
  for (const item of order.line_items) {
    if (!isRecord(item)) continue;
    const quantity = quantityOf(item.quantity);
    if (!quantity) continue;
    const sku = typeof item.sku === "string" ? item.sku.trim() : "";
    const name = firstString(item.name, item.title);
    const itemId = shopifyGaItemId(idValue(item.product_id), idValue(item.variant_id));
    if (!itemId && !sku && !name) continue;
    const price = money(item.price);
    const entry: Ga4PurchaseItem = { quantity };
    if (itemId) entry.item_id = itemId;
    else if (sku) entry.item_id = sku.slice(0, 100);
    if (name) entry.item_name = name.slice(0, 100);
    if (price !== undefined) entry.price = price;
    items.push(entry);
  }
  return items;
}

function shippingAmount(order: Record<string, unknown>): number | undefined {
  const current = moneySet(order.current_shipping_price_set);
  if (current !== undefined) return current;
  const total = moneySet(order.total_shipping_price_set);
  if (total !== undefined) return total;
  if (!Array.isArray(order.shipping_lines)) return undefined;
  let sum = 0;
  let any = false;
  for (const line of order.shipping_lines) {
    if (!isRecord(line)) continue;
    const amount = money(
      typeof line.discounted_price === "string" || typeof line.discounted_price === "number"
        ? line.discounted_price
        : line.price,
    );
    if (amount === undefined) continue;
    sum += amount;
    any = true;
  }
  return any ? Math.round(sum * 100) / 100 : undefined;
}

function moneySet(value: unknown): number | undefined {
  if (!isRecord(value) || !isRecord(value.shop_money)) return undefined;
  return money(value.shop_money.amount);
}

function money(amount: unknown): number | undefined {
  const numeric =
    typeof amount === "number" ? amount : typeof amount === "string" ? Number(amount) : Number.NaN;
  if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1_000_000) return undefined;
  return Math.round(numeric * 100) / 100;
}

function quantityOf(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  return rounded >= 1 && rounded <= 999 ? rounded : null;
}

function currencyCode(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : undefined;
}

function noteAttribute(order: Record<string, unknown>, name: string): string | null {
  if (!Array.isArray(order.note_attributes)) return null;
  for (const attribute of order.note_attributes) {
    if (!isRecord(attribute)) continue;
    const key =
      typeof attribute.name === "string"
        ? attribute.name
        : typeof attribute.key === "string"
          ? attribute.key
          : "";
    if (key.toLowerCase() !== name) continue;
    return typeof attribute.value === "string" ? attribute.value : null;
  }
  return null;
}

function idValue(value: unknown): string | number | null {
  return typeof value === "number" || typeof value === "string" ? value : null;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
