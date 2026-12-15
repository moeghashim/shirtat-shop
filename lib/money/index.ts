import { formatMoney } from "@shopify/hydrogen";

import { shopConfig } from "@/lib/config";
import type { Money, UnitPrice, UnitPriceUnit } from "@/lib/money/types";

const UNIT_LABELS: Record<UnitPriceUnit, string> = {
  CL: "cl",
  CM: "cm",
  FLOZ: "fl oz",
  FT: "ft",
  FT2: "sq ft",
  G: "g",
  GAL: "gal",
  IN: "in",
  ITEM: "item",
  KG: "kg",
  L: "L",
  LB: "lb",
  M: "m",
  M2: "m²",
  M3: "m³",
  MG: "mg",
  ML: "ml",
  MM: "mm",
  OZ: "oz",
  PT: "pt",
  QT: "qt",
  YD: "yd",
};

export function isUnitPriceUnit(unit: string): unit is UnitPriceUnit {
  return unit in UNIT_LABELS;
}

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

export function formatUnitPrice(
  unitPrice: UnitPrice,
  locale: string = shopConfig.localization.locale,
): string {
  const unit = UNIT_LABELS[unitPrice.referenceUnit];
  const base =
    unitPrice.referenceValue === 1
      ? unit
      : `${new Intl.NumberFormat(locale).format(unitPrice.referenceValue)} ${unit}`;
  return `${formatPrice(unitPrice.price, locale)} / ${base}`;
}

function currencyDigits(currencyCode: string): number {
  return (
    new Intl.NumberFormat("en", { currency: currencyCode, style: "currency" }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

export function fromMinorUnits(amount: number, currencyCode: string): Money {
  const digits = currencyDigits(currencyCode);
  return { amount: (amount / 10 ** digits).toFixed(digits), currencyCode };
}

export function toMinorUnits(amount: number, currencyCode: string): number {
  return Math.round(amount * 10 ** currencyDigits(currencyCode));
}
