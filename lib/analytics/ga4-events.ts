import { GA_MEASUREMENT_ID } from "@/lib/analytics";

export const GA4_ITEM_BRAND = "Shirtat";

const OPTIMISTIC_LINE_ID = "optimistic:";

export type Ga4EcommerceEvent = "add_to_cart" | "begin_checkout" | "view_cart" | "view_item";

export interface Ga4Item {
  item_brand: typeof GA4_ITEM_BRAND;
  item_id: string;
  item_name: string;
  item_variant?: string;
  price: number;
  quantity: number;
}

export interface Ga4EcommerceParams {
  currency: string;
  items: Ga4Item[];
  value: number;
}

export interface Ga4ItemInput {
  id?: string | null;
  name?: string | null;
  price?: string | number | null;
  quantity?: number | null;
  sku?: string | null;
  variant?: string | null;
}

export interface Ga4CartLineLike {
  cost?: { amountPerQuantity?: { amount?: string | null } | null } | null;
  merchandise?: {
    id?: string | null;
    product?: { title?: string | null } | null;
    sku?: unknown;
    title?: string | null;
  } | null;
  quantity?: number | null;
}

export interface Ga4CartLike {
  cost?: { totalAmount?: { amount?: string | null; currencyCode?: string | null } | null } | null;
  lines?: { nodes?: readonly Ga4CartLineLike[] | null } | null;
}

export interface Ga4TrackedLine {
  id: string;
  merchandise?: { id?: string | null; sku?: unknown } | null;
  quantity: number;
}

export interface Ga4TrackedCart {
  data: { lines: { nodes: readonly Ga4TrackedLine[] } };
  pending: { lines: { size: number } };
}

declare global {
  interface Window {
    google_tag_manager?: Record<string, unknown>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function ga4EcommerceParams(input: {
  currency?: string | null;
  items: readonly Ga4ItemInput[];
  value?: string | number | null;
}): Ga4EcommerceParams | null {
  const currency = currencyCode(input.currency);
  if (!currency) return null;
  const items = input.items.flatMap((item) => {
    const mapped = ga4Item(item);
    return mapped ? [mapped] : [];
  });
  const explicit = input.value == null ? null : money(input.value);
  const value = explicit ?? itemsValue(items);
  if (value == null) return null;
  if (!items.length && explicit == null) return null;
  return { currency, items, value };
}

export function ga4ParamsForCart(cart: Ga4CartLike): Ga4EcommerceParams | null {
  return ga4EcommerceParams({
    currency: cart.cost?.totalAmount?.currencyCode,
    items: (cart.lines?.nodes ?? []).map((line) => ({
      id: line.merchandise?.id,
      name: line.merchandise?.product?.title,
      price: line.cost?.amountPerQuantity?.amount,
      quantity: line.quantity,
      sku: typeof line.merchandise?.sku === "string" ? line.merchandise.sku : null,
      variant: line.merchandise?.title,
    })),
    value: cart.cost?.totalAmount?.amount,
  });
}

export function variantQuantity(cart: Ga4TrackedCart | null, variantId: string): number {
  if (!cart) return 0;
  let quantity = 0;
  for (const line of cart.data.lines.nodes) {
    if (line.merchandise?.id !== variantId || isOptimisticLine(line.id)) continue;
    quantity += line.quantity;
  }
  return quantity;
}

// Null while the add is still in flight. Zero when the cart settled without the variant increasing.
export function confirmedAddDelta(
  cart: Ga4TrackedCart,
  variantId: string,
  previousQuantity: number,
): number | null {
  if (cart.pending.lines.size > 0) return null;
  let quantity = 0;
  for (const line of cart.data.lines.nodes) {
    if (line.merchandise?.id !== variantId) continue;
    if (isOptimisticLine(line.id)) return null;
    quantity += line.quantity;
  }
  const delta = quantity - previousQuantity;
  return delta > 0 ? delta : 0;
}

export function lineSku(cart: Ga4TrackedCart, variantId: string): string | null {
  for (const line of cart.data.lines.nodes) {
    if (line.merchandise?.id !== variantId || isOptimisticLine(line.id)) continue;
    return typeof line.merchandise.sku === "string" ? line.merchandise.sku : null;
  }
  return null;
}

export function ga4Event(
  name: Ga4EcommerceEvent,
  params: Ga4EcommerceParams,
  hooks?: { eventCallback?: () => void; eventTimeout?: number },
): boolean {
  if (typeof window === "undefined") return false;
  const gtag = window.gtag;
  if (typeof gtag !== "function") return false;
  const payload: Record<string, unknown> = { ...params, send_to: GA_MEASUREMENT_ID };
  if (hooks?.eventCallback) {
    payload.event_callback = hooks.eventCallback;
    payload.event_timeout = hooks.eventTimeout ?? 1200;
    // Beacon survives the checkout navigation that follows this event.
    payload.transport_type = "beacon";
  }
  gtag("event", name, payload);
  return true;
}

// Resolves after gtag has sent the hit, or after the timeout, so checkout can navigate.
export function ga4EventThen(
  name: Ga4EcommerceEvent,
  params: Ga4EcommerceParams,
  timeoutMs = 1200,
): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, timeoutMs + 400);
    try {
      if (!ga4Event(name, params, { eventCallback: done, eventTimeout: timeoutMs })) done();
    } catch {
      done();
    }
  });
}

// The head stub queues the event until gtag.js runs. One send, including a short wait for that stub.
export function ga4EventOnce(
  name: Ga4EcommerceEvent,
  params: Ga4EcommerceParams,
  onSent?: () => void,
): () => void {
  if (typeof window === "undefined") return () => {};
  let sent = false;
  const send = () => {
    if (sent) return true;
    if (!ga4Event(name, params)) return false;
    sent = true;
    onSent?.();
    return true;
  };
  if (send()) return () => {};
  const timer = window.setInterval(() => {
    if (!send()) return;
    window.clearInterval(timer);
    window.clearTimeout(stop);
  }, 250);
  const stop = window.setTimeout(() => {
    window.clearInterval(timer);
  }, 10_000);
  return () => {
    sent = true;
    window.clearInterval(timer);
    window.clearTimeout(stop);
  };
}

export function whenGoogleTagReady(timeoutMs: number): Promise<void> {
  if (typeof window === "undefined" || googleTagReady()) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setInterval(() => {
      if (!googleTagReady()) return;
      window.clearInterval(timer);
      window.clearTimeout(stop);
      resolve();
    }, 50);
    const stop = window.setTimeout(() => {
      window.clearInterval(timer);
      resolve();
    }, timeoutMs);
  });
}

function googleTagReady(): boolean {
  const manager = window.google_tag_manager;
  return typeof manager === "object" && manager !== null && GA_MEASUREMENT_ID in manager;
}

function ga4Item(input: Ga4ItemInput): Ga4Item | null {
  const itemId = clean(input.sku) ?? clean(input.id);
  const itemName = clean(input.name);
  const price = money(input.price);
  const quantity = quantityOf(input.quantity);
  if (!itemId || !itemName || price == null || quantity == null) return null;
  const variant = clean(input.variant);
  const item: Ga4Item = {
    item_brand: GA4_ITEM_BRAND,
    item_id: itemId,
    item_name: itemName,
    price,
    quantity,
  };
  if (variant && variant.toLowerCase() !== "default title") item.item_variant = variant;
  return item;
}

function itemsValue(items: readonly Ga4Item[]): number | null {
  if (!items.length) return null;
  const sum = items.reduce((total, item) => total + item.price * item.quantity, 0);
  return money(sum);
}

function money(amount: string | number | null | undefined): number | null {
  const numeric =
    typeof amount === "number" ? amount : typeof amount === "string" ? Number(amount) : Number.NaN;
  if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1_000_000) return null;
  return Math.round(numeric * 100) / 100;
}

function quantityOf(value: number | null | undefined): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.round(value);
  return rounded >= 1 && rounded <= 999 ? rounded : null;
}

function currencyCode(value: string | null | undefined): string | null {
  if (!value) return null;
  const code = value.trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : null;
}

function clean(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 100) : null;
}

function isOptimisticLine(id: string): boolean {
  return id.startsWith(OPTIMISTIC_LINE_ID);
}
