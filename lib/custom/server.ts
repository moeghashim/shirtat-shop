import { cacheLife, cacheTag } from "next/cache";

import type { CommerceLocale } from "@/lib/config/types";
import { fetchProductWithVariants } from "@/lib/shopify/operations/products/server";

function storefrontConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN &&
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
  );
}

/** The design builder's product, cached only after a real Storefront response. */
export async function loadCustomProduct(handle: string, locale: CommerceLocale) {
  if (!storefrontConfigured()) return undefined;
  return readCustomProduct(handle, locale);
}

async function readCustomProduct(handle: string, locale: CommerceLocale) {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("products", `product-handle-${handle}`);
  return fetchProductWithVariants({ handle, locale });
}
