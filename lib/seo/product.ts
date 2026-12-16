import { shopConfig } from "@/lib/config";
import { socialLinks } from "@/lib/config/social";
import { type Locale, localizePath } from "@/lib/i18n";
import { LEGAL } from "@/lib/legal/content";
import {
  DOMESTIC_COUNTRY,
  RETURN_POLICY_COUNTRIES,
  UK_COUNTRY,
  UK_SHIPPING_RATE_GBP,
  WORLDWIDE_SHIPPING_RATE_USD,
  WORLDWIDE_ZONE_COUNTRIES,
  definedRegion,
  monetaryAmount,
} from "@/lib/seo/shipping-destinations";

export interface OfferPolicyFacts {
  returns: string;
  shipping: string;
}

/** Sentences taken from the shipping and refunds pages, in that page's wording. */
export function offerPolicyFacts(locale: Locale): OfferPolicyFacts {
  const refunds = LEGAL.refunds[locale];
  const shipping = LEGAL.shipping[locale];
  // Refund sections are blank, defects, then change of mind.
  return {
    returns: [
      refunds.intro,
      refunds.sections[0]?.body[0],
      refunds.sections[2]?.body[0],
      refunds.sections[1]?.body[0],
    ]
      .filter((part): part is string => Boolean(part))
      .join(" "),
    shipping: [
      shipping.intro,
      shipping.sections[1]?.body[0],
      shipping.sections[2]?.body[0],
      shipping.sections[3]?.body[0],
    ]
      .filter((part): part is string => Boolean(part))
      .join(" "),
  };
}

export function absoluteStoreUrl(locale: Locale, path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${shopConfig.site.url}${localizePath(locale, path)}`;
}

function dayRange(min: number, max: number, unitText: string) {
  return {
    "@type": "QuantitativeValue",
    maxValue: max,
    minValue: min,
    unitCode: "DAY",
    unitText,
  };
}

function offerShippingDetails(
  description: string,
  destinations: readonly string[],
  rate: { currency: string; value: number },
  transit: { max: number; min: number },
  unitText: string,
) {
  return {
    "@type": "OfferShippingDetails",
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: dayRange(2, 5, unitText),
      transitTime: dayRange(transit.min, transit.max, unitText),
    },
    description,
    shippingDestination:
      destinations.length === 1
        ? definedRegion(destinations[0]!)
        : destinations.map((country) => definedRegion(country)),
    shippingRate: monetaryAmount(rate.value, rate.currency),
  };
}

export function shippingDetailsJsonLd(locale: Locale, description: string, currencyCode = "USD") {
  const unitText = locale === "ar" ? "أيام عمل" : "business days";
  const details = [];
  if (currencyCode === "USD") {
    details.push(
      offerShippingDetails(
        description,
        [DOMESTIC_COUNTRY],
        { currency: "USD", value: WORLDWIDE_SHIPPING_RATE_USD },
        { max: 7, min: 3 },
        unitText,
      ),
      offerShippingDetails(
        description,
        WORLDWIDE_ZONE_COUNTRIES.filter((country) => country !== DOMESTIC_COUNTRY),
        { currency: "USD", value: WORLDWIDE_SHIPPING_RATE_USD },
        { max: 20, min: 7 },
        unitText,
      ),
    );
  }
  if (currencyCode === "GBP") {
    details.push(
      offerShippingDetails(
        description,
        [UK_COUNTRY],
        { currency: "GBP", value: UK_SHIPPING_RATE_GBP },
        { max: 7, min: 3 },
        unitText,
      ),
    );
  }
  return details;
}

function shippingDetailsField(locale: Locale, description: string, currencyCode: string) {
  const shippingDetails = shippingDetailsJsonLd(locale, description, currencyCode);
  return shippingDetails.length > 0 ? { shippingDetails } : {};
}

const RETURN_POLICY_DESCRIPTION = {
  ar: "يمكن إرجاع القطع السادة التي بلا طباعة أو تطريز خلال 30 يومًا من التسليم إذا كانت غير ملبوسة ومعها بطاقات السعر. يدفع المشتري تكلفة شحن الإرجاع، ويُرد المبلغ إلى وسيلة الدفع الأصلية. لا يمكن إرجاع القطع المطبوعة أو المطرّزة بسبب تغيّر الرأي أو المقاس. القطع المعيبة أو ذات الطباعة الخاطئة أو التالفة أو غير المطابقة للطلب: استبدال مجاني أو استرداد كامل خلال 30 يومًا من التسليم.",
  en: "Blank items with no print or embroidery can be returned within 30 days of delivery, unworn with tags. The customer pays return shipping, and the refund goes to the original payment method. Printed or embroidered items can't be returned for change of mind or size. Defective, misprinted, damaged or wrong items: free replacement or full refund within 30 days of delivery.",
} as const;

const NO_DECORATION_METHOD = new Set([
  "blank",
  "no print",
  "no printing",
  "none",
  "not printed",
  "unprinted",
]);

// specs.blank names the base garment, so a method that only mentions "this blank" stays customized.
export function isReturnableBlank(input: {
  printMethod?: string | null;
  tags?: readonly string[];
}): boolean {
  const tags = (input.tags ?? []).map((tag) => tag.trim().toLowerCase());
  const method = input.printMethod?.trim().toLowerCase() ?? "";
  const taggedBlank = tags.includes("blank");
  const undecorated = method.length > 0 && NO_DECORATION_METHOD.has(method);
  if (!taggedBlank && !undecorated) return false;
  if (tags.includes("embroidery")) return false;
  if (method.length > 0 && !undecorated) return false;
  return true;
}

export function returnPolicyJsonLd(locale: Locale, blank = false) {
  const shared = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: [...RETURN_POLICY_COUNTRIES],
    description: RETURN_POLICY_DESCRIPTION[locale],
    merchantReturnLink: absoluteStoreUrl(locale, "/refunds"),
  };
  if (!blank) {
    return {
      ...shared,
      returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
    };
  }
  return {
    ...shared,
    merchantReturnDays: 30,
    returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    returnMethod: "https://schema.org/ReturnByMail",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  };
}

export interface ProductJsonLdImage {
  caption: string;
  height: number;
  url: string;
  width: number;
}

export interface ProductJsonLdInput {
  availableForSale: boolean;
  currencyCode: string;
  description: string;
  handle: string;
  highPrice: string;
  images: ProductJsonLdImage[];
  locale: Locale;
  lowPrice: string;
  name: string;
  offerCount: number;
  printMethod?: string | null;
  properties: { name: string; value: string }[];
  sku?: string;
  tags?: readonly string[];
}

export function productJsonLd(input: ProductJsonLdInput) {
  const facts = offerPolicyFacts(input.locale);
  const url = absoluteStoreUrl(input.locale, `/products/${input.handle}`);
  const availability = input.availableForSale
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const singlePrice = input.lowPrice === input.highPrice;
  const commerce = {
    availability,
    hasMerchantReturnPolicy: returnPolicyJsonLd(
      input.locale,
      isReturnableBlank({ printMethod: input.printMethod, tags: input.tags }),
    ),
    priceCurrency: input.currencyCode,
    url,
    ...(input.sku ? { mpn: input.sku, sku: input.sku } : {}),
    ...shippingDetailsField(input.locale, facts.shipping, input.currencyCode),
  };
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    additionalProperty: input.properties.length
      ? input.properties.map((property) => ({
          "@type": "PropertyValue",
          name: property.name,
          value: property.value,
        }))
      : undefined,
    brand: { "@type": "Brand", name: shopConfig.site.name },
    description: input.description,
    ...(input.sku ? { mpn: input.sku, sku: input.sku } : {}),
    image: input.images.map((image) => ({
      "@type": "ImageObject",
      caption: image.caption,
      ...(image.height > 0 ? { height: image.height } : {}),
      name: image.caption,
      url: image.url,
      ...(image.width > 0 ? { width: image.width } : {}),
    })),
    name: input.name,
    offers: singlePrice
      ? { "@type": "Offer", ...commerce, price: input.lowPrice }
      : {
          "@type": "AggregateOffer",
          ...commerce,
          highPrice: input.highPrice,
          lowPrice: input.lowPrice,
          offerCount: input.offerCount,
        },
  };
}

export function organizationJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    alternateName: "شيرتات",
    hasMerchantReturnPolicy: returnPolicyJsonLd(locale),
    logo: `${shopConfig.site.url}/icons/icon-512.png`,
    name: shopConfig.site.name,
    sameAs: socialLinks.map((link) => link.url),
    url: shopConfig.site.url,
  };
}

export function breadcrumbJsonLd(locale: Locale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      item: absoluteStoreUrl(locale, item.path),
      name: item.name,
      position: index + 1,
    })),
  };
}

export function articleJsonLd(input: {
  authorName?: string;
  dateModified?: string;
  datePublished?: string;
  description: string;
  headline: string;
  locale: Locale;
  path: string;
}) {
  const organization = {
    "@type": "Organization" as const,
    name: shopConfig.site.name,
    url: shopConfig.site.url,
  };
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    author: {
      "@type": "Organization",
      name: input.authorName ?? shopConfig.site.name,
      url: shopConfig.site.url,
    },
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    description: input.description,
    headline: input.headline,
    inLanguage: input.locale === "ar" ? "ar" : "en-US",
    mainEntityOfPage: absoluteStoreUrl(input.locale, input.path),
    publisher: organization,
  };
}

export function definedTermJsonLd(input: {
  description: string;
  locale: Locale;
  name: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    description: input.description,
    inDefinedTermSet: absoluteStoreUrl(input.locale, "/glossary"),
    inLanguage: input.locale === "ar" ? "ar" : "en-US",
    name: input.name,
    url: absoluteStoreUrl(input.locale, input.path),
  };
}

export function faqPageJsonLd(items: { answer: string; question: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      acceptedAnswer: { "@type": "Answer", text: item.answer },
      name: item.question,
    })),
  };
}

export function itemListJsonLd(locale: Locale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      name: item.name,
      position: index + 1,
      url: absoluteStoreUrl(locale, item.path),
    })),
    numberOfItems: items.length,
  };
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}

function isAbsoluteUrl(value: unknown): value is string {
  return typeof value === "string" && (value.startsWith("https://") || value.startsWith("http://"));
}

function dayRangeErrors(value: unknown, label: string): string[] {
  const range = asRecord(value);
  if (!range) return [`${label} missing`];
  const errors: string[] = [];
  if (range["@type"] !== "QuantitativeValue") errors.push(`${label} type`);
  if (typeof range.minValue !== "number" || typeof range.maxValue !== "number") {
    errors.push(`${label} min/max`);
  } else if (range.minValue > range.maxValue) errors.push(`${label} inverted`);
  if (range.unitCode !== "DAY" && range.unitCode !== "d") errors.push(`${label} unitCode`);
  if (typeof range.unitText !== "string" || range.unitText.length === 0) {
    errors.push(`${label} unit`);
  }
  return errors;
}

/** Local stand-in for the Product, Offer, breadcrumb and ItemList checks a rich-results test applies. */
export function auditJsonLd(schema: unknown): string[] {
  const node = asRecord(schema);
  if (!node) return ["schema is not an object"];
  const type = node["@type"];
  if (type === "Product") return auditProduct(node);
  if (type === "BreadcrumbList") return auditBreadcrumb(node);
  if (type === "ItemList") return auditItemList(node);
  if (type === "Organization") return auditOrganization(node);
  return [`unsupported @type ${String(type)}`];
}

function auditIdentifier(node: Record<string, unknown>, label: string): string[] {
  const errors: string[] = [];
  if (node.sku !== undefined && typeof node.sku !== "string") errors.push(`${label} sku`);
  if (node.mpn !== undefined && typeof node.mpn !== "string") errors.push(`${label} mpn`);
  if ((node.sku === undefined) !== (node.mpn === undefined) || node.mpn !== node.sku) {
    errors.push(`${label} mpn`);
  }
  for (const key of ["gtin", "gtin8", "gtin12", "gtin13", "gtin14"]) {
    if (node[key] !== undefined) errors.push(`${label} ${key}`);
  }
  return errors;
}

function auditReturnPolicy(value: unknown): string[] {
  const policy = asRecord(value);
  if (!policy || policy["@type"] !== "MerchantReturnPolicy") return ["hasMerchantReturnPolicy"];
  const errors: string[] = [];
  const category = policy.returnPolicyCategory;
  const absent = [
    "customerRemorseReturnFees",
    "itemDefectReturnFees",
    "refundType",
    "returnShippingFeesAmount",
  ];
  if (category === "https://schema.org/MerchantReturnNotPermitted") {
    for (const key of [...absent, "merchantReturnDays", "returnFees", "returnMethod"]) {
      if (policy[key] !== undefined) errors.push(key);
    }
  } else if (category === "https://schema.org/MerchantReturnFiniteReturnWindow") {
    if (policy.merchantReturnDays !== 30) errors.push("merchantReturnDays");
    if (policy.returnFees !== "https://schema.org/ReturnFeesCustomerResponsibility") {
      errors.push("returnFees");
    }
    if (policy.returnMethod !== "https://schema.org/ReturnByMail") errors.push("returnMethod");
    for (const key of absent) {
      if (policy[key] !== undefined) errors.push(key);
    }
  } else {
    errors.push("returnPolicyCategory");
  }
  if (!isAbsoluteUrl(policy.merchantReturnLink)) errors.push("merchantReturnLink");
  if (typeof policy.description !== "string" || policy.description.length === 0) {
    errors.push("return description");
  }
  const countries = Array.isArray(policy.applicableCountry)
    ? policy.applicableCountry
    : [policy.applicableCountry];
  if (
    countries.length === 0 ||
    countries.length > 50 ||
    countries.some((country) => typeof country !== "string" || country.length !== 2)
  ) {
    errors.push("applicableCountry");
  }
  return errors;
}

function auditShippingDetails(value: unknown, offerCurrency: unknown): string[] {
  const details = Array.isArray(value) ? value : [];
  const errors: string[] = [];
  if (details.length === 0) errors.push("shippingDetails");
  details.forEach((detail, index) => {
    const row = asRecord(detail);
    if (!row || row["@type"] !== "OfferShippingDetails") {
      errors.push(`shippingDetails ${index} type`);
      return;
    }
    const time = asRecord(row.deliveryTime);
    if (!time || time["@type"] !== "ShippingDeliveryTime") {
      errors.push(`shippingDetails ${index} deliveryTime`);
      return;
    }
    errors.push(...dayRangeErrors(time.handlingTime, `handling ${index}`));
    errors.push(...dayRangeErrors(time.transitTime, `transit ${index}`));
    const destinations = Array.isArray(row.shippingDestination)
      ? row.shippingDestination
      : [row.shippingDestination];
    if (destinations.length === 0) errors.push(`shippingDetails ${index} destination`);
    for (const destination of destinations) {
      const region = asRecord(destination);
      if (
        !region ||
        region["@type"] !== "DefinedRegion" ||
        typeof region.addressCountry !== "string" ||
        region.addressCountry.length !== 2
      ) {
        errors.push(`shippingDetails ${index} destination`);
        break;
      }
    }
    const rate = asRecord(row.shippingRate);
    if (
      !rate ||
      rate["@type"] !== "MonetaryAmount" ||
      typeof rate.value !== "number" ||
      typeof rate.currency !== "string" ||
      rate.currency.length !== 3
    ) {
      errors.push(`shippingDetails ${index} shippingRate`);
    } else if (typeof offerCurrency === "string" && rate.currency !== offerCurrency) {
      errors.push(`shippingDetails ${index} shippingRate currency`);
    }
  });
  return errors;
}

function auditProduct(node: Record<string, unknown>): string[] {
  const errors: string[] = [];
  if (node["@context"] !== "https://schema.org") errors.push("Product context");
  if (typeof node.name !== "string" || node.name.length === 0) errors.push("Product name");
  if (typeof node.description !== "string") errors.push("Product description");
  if (!Array.isArray(node.image) || node.image.length === 0) errors.push("Product image");
  const brand = asRecord(node.brand);
  if (!brand || brand["@type"] !== "Brand" || brand.name !== shopConfig.site.name) {
    errors.push("Product brand");
  }
  errors.push(...auditIdentifier(node, "Product"));
  const offer = asRecord(node.offers);
  if (!offer) return [...errors, "Product offers"];
  const offerType = offer["@type"];
  if (offerType !== "Offer" && offerType !== "AggregateOffer") errors.push("Offer type");
  if (offerType === "Offer" && typeof offer.price !== "string") errors.push("Offer price");
  if (offerType === "AggregateOffer") {
    if (typeof offer.lowPrice !== "string" || typeof offer.highPrice !== "string") {
      errors.push("AggregateOffer prices");
    }
    if (typeof offer.offerCount !== "number" || offer.offerCount < 1) {
      errors.push("AggregateOffer offerCount");
    }
  }
  if (typeof offer.priceCurrency !== "string" || offer.priceCurrency.length !== 3) {
    errors.push("Offer priceCurrency");
  }
  if (
    offer.availability !== "https://schema.org/InStock" &&
    offer.availability !== "https://schema.org/OutOfStock"
  ) {
    errors.push("Offer availability");
  }
  if (!isAbsoluteUrl(offer.url)) errors.push("Offer url");
  errors.push(...auditIdentifier(offer, "Offer"));
  if (offer.shippingRate !== undefined) errors.push("shipping rate invented");
  if (offer.shippingDetails !== undefined) {
    errors.push(...auditShippingDetails(offer.shippingDetails, offer.priceCurrency));
  }
  errors.push(...auditReturnPolicy(offer.hasMerchantReturnPolicy));
  if (Array.isArray(node.additionalProperty)) {
    for (const property of node.additionalProperty) {
      const row = asRecord(property);
      if (
        !row ||
        row["@type"] !== "PropertyValue" ||
        typeof row.name !== "string" ||
        typeof row.value !== "string"
      ) {
        errors.push("additionalProperty");
      }
    }
  }
  return errors;
}

function auditBreadcrumb(node: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const items = Array.isArray(node.itemListElement) ? node.itemListElement : [];
  if (items.length < 2) errors.push("breadcrumb length");
  items.forEach((item, index) => {
    const row = asRecord(item);
    if (!row || row["@type"] !== "ListItem") errors.push(`breadcrumb ${index} type`);
    else {
      if (row.position !== index + 1) errors.push(`breadcrumb ${index} position`);
      if (typeof row.name !== "string" || row.name.length === 0)
        errors.push(`breadcrumb ${index} name`);
      if (!isAbsoluteUrl(row.item)) errors.push(`breadcrumb ${index} item`);
    }
  });
  return errors;
}

function auditItemList(node: Record<string, unknown>): string[] {
  const errors: string[] = [];
  const items = Array.isArray(node.itemListElement) ? node.itemListElement : [];
  if (items.length === 0) errors.push("ItemList empty");
  if (node.numberOfItems !== items.length) errors.push("ItemList numberOfItems");
  items.forEach((item, index) => {
    const row = asRecord(item);
    if (!row || row["@type"] !== "ListItem") errors.push(`ItemList ${index} type`);
    else {
      if (row.position !== index + 1) errors.push(`ItemList ${index} position`);
      if (typeof row.name !== "string" || row.name.length === 0)
        errors.push(`ItemList ${index} name`);
      if (!isAbsoluteUrl(row.url)) errors.push(`ItemList ${index} url`);
    }
  });
  return errors;
}

function auditOrganization(node: Record<string, unknown>): string[] {
  const errors: string[] = [];
  if (typeof node.name !== "string" || node.name.length === 0) errors.push("Organization name");
  if (node.alternateName !== "شيرتات") errors.push("Organization alternateName");
  if (!isAbsoluteUrl(node.url)) errors.push("Organization url");
  if (node.hasMerchantReturnPolicy !== undefined) {
    errors.push(...auditReturnPolicy(node.hasMerchantReturnPolicy));
  }
  return errors;
}
