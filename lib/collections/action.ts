"use server";

import { z } from "zod";

import { PRODUCTS_PER_PAGE, resolveBrowseParams } from "@/lib/collections";
import { fetchThemeBrowsePage } from "@/lib/collections/server";
import { isVirtualCollection } from "@/lib/collections/theme";
import type { BrowseSource } from "@/lib/collections/types";
import { commerceLocaleFromHeaders } from "@/lib/commerce/server";
import type { ProductPage } from "@/lib/product/types";
import {
  fetchCollectionProducts,
  fetchSearchIndexProducts,
} from "@/lib/shopify/operations/products/server";

const LOAD_MORE_INPUT = z.strictObject({
  cursor: z.string().min(1),
  search: z.string(),
  source: z.discriminatedUnion("type", [
    z.strictObject({ collection: z.string().min(1), type: z.literal("collection") }),
    z.strictObject({ query: z.string().optional(), type: z.literal("search") }),
  ]) satisfies z.ZodType<BrowseSource>,
});

const EMPTY_PAGE: ProductPage = {
  pageInfo: { endCursor: null, hasNextPage: false, hasPreviousPage: false, startCursor: null },
  products: [],
};

export async function loadMoreBrowseProductsAction(input: {
  cursor: string;
  search: string;
  source: BrowseSource;
}): Promise<ProductPage> {
  const parsed = LOAD_MORE_INPUT.safeParse(input);
  if (!parsed.success) return EMPTY_PAGE;
  const { cursor, search, source } = parsed.data;

  const locale = await commerceLocaleFromHeaders();
  if (source.type === "search") {
    const { filters, sort } = resolveBrowseParams(search);
    // Storefront `search` cursor is anchored to the original `first`; using a different page size returns count=0.
    return fetchSearchIndexProducts({
      cursor,
      filters,
      limit: PRODUCTS_PER_PAGE,
      locale,
      query: source.query,
      sortKey: sort,
    });
  }
  const { culture, filters, occasion, sort } = resolveBrowseParams(search, source.collection);
  if (
    isVirtualCollection(source.collection) ||
    culture ||
    occasion ||
    cursor.startsWith("theme:")
  ) {
    const page = await fetchThemeBrowsePage({
      cursor,
      handle: source.collection,
      locale,
      search,
    });
    return { pageInfo: page.pageInfo, products: page.products };
  }
  const { pageInfo, products } = await fetchCollectionProducts({
    collection: source.collection,
    cursor,
    filters,
    limit: PRODUCTS_PER_PAGE,
    locale,
    sortKey: sort,
  });
  return { pageInfo, products };
}
