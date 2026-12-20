import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/lib/cache-tags";
import { describeCollection, PRODUCTS_PER_PAGE, resolveBrowseParams } from "@/lib/collections";
import {
  categoryCollection,
  collectionDocument,
  collectionLeads,
  localizeCategory,
} from "@/lib/collections/categories";
import {
  CULTURES_HANDLE,
  cultureFacets,
  isVirtualCollection,
  occasionFacets,
  OCCASIONS_HANDLE,
  productMatchesCulture,
  productMatchesOccasion,
  type ThemeFacetValue,
  themePageCursor,
  themePageOffset,
} from "@/lib/collections/theme";
import type {
  BrowseResults,
  BrowseState,
  Collection,
  CollectionWithThumbnail,
} from "@/lib/collections/types";
import { shopConfig } from "@/lib/config";
import type { CommerceLocale } from "@/lib/config/types";
import { type Locale, translate } from "@/lib/i18n";
import { getCommerceLocale, getLocale } from "@/lib/i18n/server";
import { collectCatalogProducts, tagProductCards } from "@/lib/product/server";
import type { ProductCard } from "@/lib/product/types";
import { buildAlternates, buildOpenGraph, siteOgImages } from "@/lib/seo";
import { getNumericShopifyId } from "@/lib/shopify/id/server";
import {
  fetchCollection,
  fetchCollections,
  fetchCollectionsListing,
} from "@/lib/shopify/operations/collections/server";
import {
  fetchCollectionProducts,
  fetchSearchFacets,
  fetchSearchIndexProducts,
} from "@/lib/shopify/operations/products/server";

// /collections/all is a local virtual collection with no Storefront API equivalent.
export const ALL_PRODUCTS_HANDLE = "all";

function tagCollections(collections: Array<{ id?: string | null }>): void {
  for (const collection of collections) {
    const numericId = collection.id ? getNumericShopifyId(collection.id) : null;
    if (numericId) cacheTag(CACHE_TAGS.collection(numericId));
  }
}

// Bump to start a fresh remote cache entry when the collection set or its shaping changes.
const COLLECTIONS_CACHE_VERSION = 3;

export async function getCollections(
  params: { limit?: number; locale?: CommerceLocale } = {},
): Promise<Collection[]> {
  return getCollectionsCached({ ...params, v: COLLECTIONS_CACHE_VERSION });
}

async function getCollectionsCached({
  v: _v,
  ...params
}: {
  limit?: number;
  locale?: CommerceLocale;
  v: number;
}): Promise<Collection[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.collections, CACHE_TAGS.collectionsIndex);

  const collections = (await fetchCollections(params)).map((c) =>
    localizeCategory(c, params.locale?.language),
  );
  tagCollections(collections);
  return collections;
}

export async function getCollection(params: {
  handle: string;
  locale?: CommerceLocale;
}): Promise<Collection | undefined> {
  return getCollectionCached({ ...params, v: COLLECTIONS_CACHE_VERSION });
}

async function getCollectionCached({
  v: _v,
  ...params
}: {
  handle: string;
  locale?: CommerceLocale;
  v: number;
}): Promise<Collection | undefined> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.collections, CACHE_TAGS.collectionHandle(params.handle));

  const collection = await fetchCollection(params);
  // A missing handle has no ID to tag, so the creates and handle changes that can fill it refresh the index.
  if (collection) tagCollections([collection]);
  else cacheTag(CACHE_TAGS.collectionsIndex);
  return collection ? localizeCategory(collection, params.locale?.language) : collection;
}

export async function getCollectionsListing(
  params: { limit?: number; locale?: CommerceLocale } = {},
): Promise<CollectionWithThumbnail[]> {
  return getCollectionsListingCached({ ...params, v: COLLECTIONS_CACHE_VERSION });
}

async function getCollectionsListingCached({
  v: _v,
  ...params
}: {
  limit?: number;
  locale?: CommerceLocale;
  v: number;
}): Promise<CollectionWithThumbnail[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.collections, CACHE_TAGS.collectionsIndex);

  const collections = (await fetchCollectionsListing(params)).map((c) =>
    localizeCategory(c, params.locale?.language),
  );
  tagCollections(collections);
  // Thumbnails fall back to product imagery, so product updates must refresh the listing.
  tagProductCards(
    collections.flatMap((collection) =>
      collection.thumbnailProductId ? [{ id: collection.thumbnailProductId }] : [],
    ),
  );
  return collections;
}

export async function readBrowseState(
  searchParamsPromise: Promise<Record<string, string | string[] | undefined>>,
  handle?: string,
): Promise<BrowseState> {
  return resolveBrowseParams(recordToSearchParams(await searchParamsPromise), handle);
}

function recordToSearchParams(
  record: Record<string, string | string[] | undefined>,
): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, item);
    } else if (value !== undefined) {
      params.set(key, value);
    }
  }
  return params;
}

// The default view, unfiltered and in its default sort: Search & Discovery edits send no webhook, so they appear once a product or collection webhook refreshes it, and Load more's product dedupe absorbs cursor drift.
export async function getCollectionResults(params: {
  handle: string;
  locale?: CommerceLocale;
}): Promise<BrowseResults> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(
    CACHE_TAGS.collections,
    CACHE_TAGS.collectionHandle(params.handle),
    CACHE_TAGS.productsIndex,
  );

  if (isVirtualCollection(params.handle)) {
    const catalog = await loadThemeCatalog({
      handle: CULTURES_HANDLE,
      locale: params.locale,
    });
    const products = catalog.filter((product) => productMatchesCulture(product, "egyptian"));
    tagProductCards(products);
    cacheTag(CACHE_TAGS.collectionHandle(CULTURES_HANDLE));
    return themeBrowsePage({
      culture: "egyptian",
      dataSearch: "",
      facets: { filters: [] },
      handle: params.handle,
      offset: 0,
      products,
    });
  }

  const { collectionId, facets, pageInfo, products } = await fetchCollectionProducts({
    collection: params.handle,
    limit: PRODUCTS_PER_PAGE,
    locale: params.locale,
  });
  if (collectionId) tagCollections([{ id: collectionId }]);
  else cacheTag(CACHE_TAGS.collectionsIndex);
  tagProductCards(products);
  return {
    dataSearch: "",
    facets,
    pageInfo,
    products,
    source: { collection: params.handle, type: "collection" },
  };
}

export async function getAllProductsResults(
  params: { locale?: CommerceLocale } = {},
): Promise<BrowseResults> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.productsIndex);

  const [{ pageInfo, products }, { facets, total }] = await Promise.all([
    fetchSearchIndexProducts({ limit: PRODUCTS_PER_PAGE, locale: params.locale }),
    fetchSearchFacets({ locale: params.locale }),
  ]);
  tagProductCards(products);
  return { dataSearch: "", facets, pageInfo, products, source: { type: "search" }, total };
}

// Filtered and sorted views stay live; a cache entry per combination would rarely be reused.
export async function fetchCollectionResults({
  handle,
  statePromise,
}: {
  handle: string;
  statePromise: Promise<BrowseState>;
}): Promise<BrowseResults> {
  const [{ culture, dataSearch, filters, occasion, sort }, locale] = await Promise.all([
    statePromise,
    getCommerceLocale(),
  ]);
  if (isVirtualCollection(handle) || culture || occasion) {
    return fetchThemeCollectionResults({
      culture: isVirtualCollection(handle) ? "egyptian" : culture,
      dataSearch,
      filters,
      handle,
      locale,
      occasion,
      sort,
    });
  }
  const { facets, pageInfo, products } = await fetchCollectionProducts({
    collection: handle,
    filters,
    limit: PRODUCTS_PER_PAGE,
    locale,
    sortKey: sort,
  });
  return {
    dataSearch,
    facets,
    pageInfo,
    products,
    source: { collection: handle, type: "collection" },
  };
}

async function loadThemeCatalog({
  filters,
  handle,
  locale,
  sort,
}: {
  filters?: BrowseState["filters"];
  handle: string;
  locale?: CommerceLocale;
  sort?: string;
}): Promise<ProductCard[]> {
  return collectCatalogProducts(async (cursor) => {
    const page = await fetchCollectionProducts({
      collection: handle,
      cursor: cursor ?? undefined,
      filters,
      limit: COLLECTION_CATALOG_PAGE_SIZE,
      locale,
      sortKey: sort,
    });
    return page;
  });
}

function themeBrowsePage({
  culture,
  dataSearch,
  facets,
  handle,
  occasion,
  offset,
  products,
}: {
  culture?: string;
  dataSearch: string;
  facets: BrowseResults["facets"];
  handle: string;
  occasion?: string;
  offset: number;
  products: ProductCard[];
}): BrowseResults {
  const page = products.slice(offset, offset + PRODUCTS_PER_PAGE);
  const next = offset + page.length;
  return {
    ...(culture ? { culture } : {}),
    dataSearch,
    facets,
    pageInfo: {
      endCursor: next < products.length ? themePageCursor(next) : null,
      hasNextPage: next < products.length,
      hasPreviousPage: offset > 0,
      startCursor: offset > 0 ? themePageCursor(offset) : null,
    },
    ...(occasion ? { occasion } : {}),
    products: page,
    source: { collection: handle, type: "collection" },
    total: products.length,
  };
}

async function fetchThemeCollectionResults({
  culture,
  cursor,
  dataSearch,
  filters,
  handle,
  locale,
  occasion,
  sort,
}: {
  culture?: string;
  cursor?: string;
  dataSearch: string;
  filters: BrowseState["filters"];
  handle: string;
  locale?: CommerceLocale;
  occasion?: string;
  sort?: string;
}): Promise<BrowseResults> {
  const sourceHandle = isVirtualCollection(handle) ? CULTURES_HANDLE : handle;
  const [catalog, facetPage] = await Promise.all([
    loadThemeCatalog({ filters, handle: sourceHandle, locale, sort }),
    fetchCollectionProducts({
      collection: sourceHandle,
      filters,
      limit: 1,
      locale,
      sortKey: sort,
    }),
  ]);
  const products = catalog.filter((product) => {
    if (culture && !productMatchesCulture(product, culture)) return false;
    if (occasion && !productMatchesOccasion(product, occasion)) return false;
    return true;
  });
  return themeBrowsePage({
    culture,
    dataSearch,
    facets: isVirtualCollection(handle) ? { filters: [] } : facetPage.facets,
    handle,
    occasion,
    offset: themePageOffset(cursor),
    products,
  });
}

export async function fetchThemeBrowsePage({
  cursor,
  handle,
  locale,
  search,
}: {
  cursor: string;
  handle: string;
  locale?: CommerceLocale;
  search: string;
}): Promise<BrowseResults> {
  const state = resolveBrowseParams(search, handle);
  return fetchThemeCollectionResults({
    culture: isVirtualCollection(handle) ? "egyptian" : state.culture,
    cursor,
    dataSearch: state.dataSearch,
    filters: state.filters,
    handle,
    locale,
    occasion: state.occasion,
    sort: state.sort,
  });
}

export async function getCollectionThemeFacets(params: {
  handle: string;
  locale?: CommerceLocale;
}): Promise<ThemeFacetValue[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(
    CACHE_TAGS.collections,
    CACHE_TAGS.collectionHandle(params.handle),
    CACHE_TAGS.productsIndex,
  );
  if (params.handle !== CULTURES_HANDLE && params.handle !== OCCASIONS_HANDLE) return [];
  const products = await loadThemeCatalog({ handle: params.handle, locale: params.locale });
  tagProductCards(products);
  return params.handle === CULTURES_HANDLE ? cultureFacets(products) : occasionFacets(products);
}

const COLLECTION_CATALOG_PAGE_SIZE = 50;

export async function getCollectionCatalog(params: {
  handle: string;
  locale?: CommerceLocale;
}): Promise<ProductCard[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(
    CACHE_TAGS.collections,
    CACHE_TAGS.collectionHandle(params.handle),
    CACHE_TAGS.productsIndex,
  );

  if (isVirtualCollection(params.handle)) {
    const catalog = await loadThemeCatalog({
      handle: CULTURES_HANDLE,
      locale: params.locale,
    });
    const products = catalog.filter((product) => productMatchesCulture(product, "egyptian"));
    tagProductCards(products);
    cacheTag(CACHE_TAGS.collectionHandle(CULTURES_HANDLE));
    return products;
  }

  const products = await collectCatalogProducts(async (cursor) => {
    const page = await fetchCollectionProducts({
      collection: params.handle,
      cursor: cursor ?? undefined,
      limit: COLLECTION_CATALOG_PAGE_SIZE,
      locale: params.locale,
    });
    if (page.collectionId) tagCollections([{ id: page.collectionId }]);
    return page;
  });
  tagProductCards(products);
  return products;
}

export async function getAllProductsCollection(locale: Locale = "en"): Promise<Collection> {
  const title = translate(locale, "Products");
  const document = collectionDocument(ALL_PRODUCTS_HANDLE, locale);
  const description = (collectionLeads(ALL_PRODUCTS_HANDLE, locale) ?? []).join(" ");
  return {
    handle: ALL_PRODUCTS_HANDLE,
    title,
    description,
    image: null,
    path: `/collections/${ALL_PRODUCTS_HANDLE}`,
    seo: {
      description:
        document?.description ??
        `Browse every product at ${shopConfig.site.name}: compare prices and check availability.`,
      title: document?.title ?? title,
    },
  };
}

function browseMetadata(
  handle: string,
  title: string,
  description: string,
  locale: Locale = "en",
): Metadata {
  const url = `/collections/${handle}`;
  const documentTitle = title.includes("|") ? { absolute: title } : title;
  return {
    title: documentTitle,
    description,
    alternates: buildAlternates({ locale, markdown: true, pathname: url }),
    openGraph: buildOpenGraph({ locale, title, description, url, type: "website" }),
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: siteOgImages(locale),
    },
  };
}

export async function getCollectionMetadata(handle: string): Promise<Metadata> {
  const locale = await getLocale();
  const collection =
    (await getCollection({ handle, locale: await getCommerceLocale() })) ??
    categoryCollection(handle, locale);
  if (!collection) {
    return browseMetadata(
      handle,
      translate(locale, "Collection"),
      translate(locale, "Browse collection products."),
      locale,
    );
  }
  return browseMetadata(
    collection.handle,
    collection.seo.title,
    describeCollection(collection),
    locale,
  );
}

export async function getAllProductsMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const collection = await getAllProductsCollection(locale);
  return browseMetadata(
    ALL_PRODUCTS_HANDLE,
    collection.seo.title,
    describeCollection(collection),
    locale,
  );
}
