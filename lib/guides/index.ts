import { formatLocale, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/money";

import type { RailProduct } from "./types";

/** A Shopify price, with “From” / “من” when the variant range is wider than one amount. */
export function guidePrice(
  product: Pick<RailProduct, "maxPrice" | "price">,
  locale: Locale,
): string {
  const price = formatPrice(product.price, formatLocale(locale));
  const ranged = product.maxPrice.amount !== product.price.amount;
  return ranged ? (locale === "ar" ? `من ${price}` : `From ${price}`) : price;
}
