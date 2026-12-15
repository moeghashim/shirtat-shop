import type { ProductRecommendationIntent } from "@shopify/hydrogen/storefront-api-types";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/lib/cache-tags";
import type { CommerceLocale } from "@/lib/config/types";
import { isCustomDesignHandle } from "@/lib/custom/products";
import type { PageInfo } from "@/lib/pagination/types";
import type {
  ProductBundleRelationships,
  ProductCard,
  ProductDetails,
  ProductPage,
} from "@/lib/product/types";
import { getNumericShopifyId } from "@/lib/shopify/id/server";
import {
  fetchBundleRelationships,
  fetchProduct,
  fetchProductRecommendations,
  fetchSearchIndexProducts,
} from "@/lib/shopify/operations/products/server";
import type { SearchIndexProductsParams } from "@/lib/shopify/operations/products/types";

const CATALOG_PAGE_CAP = 20;
const CATALOG_PAGE_SIZE = 50;

export function productDetailsCacheLife(found: boolean): "max" | "minutes" {
  return found ? "max" : "minutes";
}

// Only valid inside a cache directive scope.
function tagProductIds(products: Array<{ id: string }>, tag: (id: string) => string): void {
  for (const product of products) {
    const numericId = getNumericShopifyId(product.id);
    if (numericId) cacheTag(tag(numericId));
  }
}

export function tagProducts(products: Array<{ id: string }>): void {
  tagProductIds(products, CACHE_TAGS.product);
}

// Card reads refresh only for the fields in PRODUCT_CARD_FIELDS in lib/cache-tags/server.ts.
export function tagProductCards(products: Array<{ id: string }>): void {
  tagProductIds(products, CACHE_TAGS.productCard);
}

export async function getProduct(params: {
  handle: string;
  locale?: CommerceLocale;
}): Promise<ProductDetails | undefined> {
  "use cache: remote";
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.productHandle(params.handle));

  const product = await fetchProduct(params);
  // cacheLife accepts one profile literal per call, not a union of profile names.
  if (productDetailsCacheLife(Boolean(product)) === "max") cacheLife("max");
  else cacheLife("minutes");
  // A missing handle has no ID to tag, so the creates and handle changes that can fill it refresh the index.
  if (product) tagProducts([product]);
  else cacheTag(CACHE_TAGS.productsIndex);
  return product;
}

// Bundle edits change the bundle product's detail, while listed products appear as cards.
export async function getBundleRelationships(params: {
  locale?: CommerceLocale;
  productId: string;
  variantId: string;
}): Promise<ProductBundleRelationships> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.products);

  const relationships = await fetchBundleRelationships(params);
  tagProducts([{ id: params.productId }]);
  tagProductCards([
    ...relationships.components.map(({ variant }) => variant.product),
    ...relationships.parents.map((variant) => variant.product),
  ]);
  return relationships;
}

export async function collectCatalogProducts(
  load: (cursor: string | null) => Promise<{ pageInfo: PageInfo; products: ProductCard[] }>,
): Promise<ProductCard[]> {
  const products: ProductCard[] = [];
  const seen = new Set<string>();
  let cursor: string | null = null;
  for (let page = 0; page < CATALOG_PAGE_CAP; page += 1) {
    const result = await load(cursor);
    for (const product of result.products) {
      if (seen.has(product.handle) || isCustomDesignHandle(product.handle)) continue;
      seen.add(product.handle);
      products.push(product);
    }
    const next = result.pageInfo.endCursor;
    if (!result.pageInfo.hasNextPage || !next || next === cursor) break;
    cursor = next;
  }
  return products;
}

export async function getProductIndex(
  params: { locale?: CommerceLocale } = {},
): Promise<ProductCard[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.productsIndex);

  const products = await collectCatalogProducts((cursor) =>
    fetchSearchIndexProducts({
      cursor: cursor ?? undefined,
      limit: CATALOG_PAGE_SIZE,
      locale: params.locale,
    }),
  );
  tagProductCards(products);
  return products;
}

// Cursor-paginated browse reads stay uncached in lib/collections/server.ts; this serves fixed grids only.
export async function getSearchIndexProducts(
  params: SearchIndexProductsParams,
): Promise<ProductPage> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.productsIndex);

  const result = await fetchSearchIndexProducts(params);
  tagProductCards(result.products);
  return result;
}

export async function getProductRecommendations({
  productId,
  ...params
}: {
  handle: string;
  intent: ProductRecommendationIntent;
  locale?: CommerceLocale;
  productId: string;
}): Promise<ProductCard[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.products);
  tagProductIds([{ id: productId }], CACHE_TAGS.recommendations);

  const products = await fetchProductRecommendations(params);
  tagProductCards(products);
  return products;
}
