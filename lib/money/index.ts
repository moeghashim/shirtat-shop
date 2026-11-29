import { formatMoney } from "@shopify/hydrogen";

import { shopConfig } from "@/lib/config";
import type { Money } from "@/lib/money/types";

export function formatCurrencySymbol(
  currencyCode: string,
  locale: string = shopConfig.localization.locale,
): string {
  // shirtat: the Shopify store currency is USD, so prices are shown as Shopify returns them
  return formatMoney({ amount: "0", currencyCode } as Money, { locale }).currencySymbol;
  // end shirtat
}

export function formatPrice(money: Money, locale: string = shopConfig.localization.locale): string {
  return formatMoney(money, { locale }).localizedString;
}
