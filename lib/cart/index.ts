import type { Cart } from "@/lib/cart/types";
import type { Locale } from "@/lib/i18n";
import { fromMinorUnits, toMinorUnits } from "@/lib/money";
import type { Money } from "@/lib/money/types";

export const CART_NOTE_MAX_LENGTH = 1000;

export interface CartAppliedDiscount {
  amount: Money;
  kind: "automatic" | "code" | "custom";
  label: string;
}

export interface CartDiscountSummary {
  discounts: CartAppliedDiscount[];
  subtotal: Money | null;
  totalSavings: Money | null;
}

export function getCartDiscountSummary(cart: Cart): CartDiscountSummary {
  const currencyCode = cart.cost.totalAmount.currencyCode;
  if (!currencyCode) {
    return { discounts: [], subtotal: null, totalSavings: null };
  }

  const grouped = new Map<
    string,
    { kind: CartAppliedDiscount["kind"]; label: string; minor: number }
  >();
  let totalSavingsMinor = 0;
  let subtotalMinor = 0;

  for (const line of cart.lines.nodes) {
    if (line.cost.subtotalAmount.currencyCode === currencyCode) {
      subtotalMinor += toMinorUnits(Number(line.cost.subtotalAmount.amount), currencyCode);
    }
    for (const allocation of line.discountAllocations ?? []) {
      if (allocation.discountedAmount.currencyCode !== currencyCode) continue;
      const minor = toMinorUnits(Number(allocation.discountedAmount.amount), currencyCode);
      if (minor <= 0) continue;

      const entry = parseDiscountAllocation(allocation);
      if (!entry) continue;

      const key = `${entry.kind}:${entry.label.toLowerCase()}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.minor += minor;
      } else {
        grouped.set(key, { kind: entry.kind, label: entry.label, minor });
      }
      totalSavingsMinor += minor;
    }
  }

  if (totalSavingsMinor <= 0) {
    return { discounts: [], subtotal: null, totalSavings: null };
  }

  return {
    discounts: Array.from(grouped.values()).map(({ kind, label, minor }) => ({
      amount: fromMinorUnits(minor, currencyCode),
      kind,
      label,
    })),
    subtotal: fromMinorUnits(subtotalMinor, currencyCode),
    totalSavings: fromMinorUnits(totalSavingsMinor, currencyCode),
  };
}

function parseDiscountAllocation(
  allocation: NonNullable<Cart["lines"]["nodes"][number]["discountAllocations"]>[number],
): { kind: CartAppliedDiscount["kind"]; label: string } | null {
  if (allocation.__typename === "CartAutomaticDiscountAllocation" && "title" in allocation) {
    const title = allocation.title.trim();
    return title ? { kind: "automatic", label: title } : null;
  }
  if (allocation.__typename === "CartCodeDiscountAllocation" && "code" in allocation) {
    const code = allocation.code.trim();
    return code ? { kind: "code", label: code } : null;
  }
  if (allocation.__typename === "CartCustomDiscountAllocation" && "title" in allocation) {
    const title = allocation.title.trim();
    return title ? { kind: "custom", label: title } : null;
  }
  return null;
}

// Shopify checkout reads ?locale=ar on the cart permalink. The cart's country and currency stay as they are.
export function checkoutUrlForLocale(url: string, locale: Locale): string {
  if (locale !== "ar" || !url) return url;
  let parsed: URL;
  try {
    parsed = new URL(url, "https://shirtat.co");
  } catch {
    return url;
  }
  if (!isCheckoutDestination(parsed)) return url;
  parsed.pathname = parsed.pathname.replace(/\/en-us(?=\/|$)/i, "/ar");
  parsed.searchParams.set("locale", "ar");
  if (/^(?:https?:)?\/\//i.test(url)) {
    const absolute = parsed.toString();
    return url.startsWith("//") ? absolute.replace(/^https?:/, "") : absolute;
  }
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

function isCheckoutDestination(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  if (host === "checkout.shirtat.co" || host.endsWith(".myshopify.com")) return true;
  if (host !== "shirtat.co" && host !== "www.shirtat.co") return false;
  const path = url.pathname;
  return (
    path === "/checkout" ||
    path.startsWith("/checkout/") ||
    path.startsWith("/cart/") ||
    path.startsWith("/checkouts/")
  );
}
