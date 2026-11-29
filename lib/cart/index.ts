import type { Locale } from "@/lib/i18n";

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
