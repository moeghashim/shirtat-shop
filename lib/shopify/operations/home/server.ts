import { gql } from "@shopify/hydrogen";

import type { CommerceLocale } from "@/lib/config/types";
import { storefront } from "@/lib/shopify/storefront/server";

const TYPE_SAMPLE = `{
  featuredImage { altText url }
  handle
  productType
  tags
  title
}`;

const HOME_TYPE_SAMPLES_QUERY = gql(/* GraphQL */ `
  query homeTypeSamples($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    babies: products(first: 5, query: "product_type:Baby") { nodes ${TYPE_SAMPLE} }
    caps: products(first: 5, query: "product_type:Cap OR product_type:Beanie") { nodes ${TYPE_SAMPLE} }
    hoodies: products(first: 1, query: "product_type:Hoodie") { nodes ${TYPE_SAMPLE} }
    kids: products(first: 5, query: "product_type:Kid OR product_type:Kids") { nodes ${TYPE_SAMPLE} }
    mugs: products(first: 1, query: "product_type:Mug") { nodes ${TYPE_SAMPLE} }
    prints: products(first: 1, query: "product_type:Poster") { nodes ${TYPE_SAMPLE} }
    shirts: products(first: 1, query: "product_type:T-Shirt") { nodes ${TYPE_SAMPLE} }
    sweatshirts: products(first: 1, query: "product_type:Sweatshirt") { nodes ${TYPE_SAMPLE} }
    totes: products(first: 1, query: "product_type:\\"Tote Bag\\"") { nodes ${TYPE_SAMPLE} }
  }
`);

const HOME_PRODUCTS_QUERY = gql(/* GraphQL */ `
  query homeProducts($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 100, sortKey: CREATED_AT, reverse: true) {
      nodes {
        featuredImage {
          altText
          url
        }
        handle
        media(first: 3) {
          nodes {
            ... on MediaImage {
              image {
                altText
                height
                url
                width
              }
            }
          }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        productType
        tags
        title
      }
    }
  }
`);

export interface HomeTypeSampleNode {
  featuredImage: { altText: string | null; url: string } | null;
  handle: string;
  productType: string;
  tags: string[];
  title: string;
}

/** Newest storefront products. Uncached; the homepage wrapper owns the cache. */
export async function fetchHomeProducts(locale: CommerceLocale) {
  const { data } = await storefront.request(HOME_PRODUCTS_QUERY, { locale });
  if (!data?.products) throw new Error("Home products are unavailable");
  return data.products.nodes;
}

/** One product from each homepage type. Uncached; the homepage wrapper owns the cache. */
export async function fetchHomeTypeSamples(locale: CommerceLocale): Promise<HomeTypeSampleNode[]> {
  const { data } = await storefront.request(HOME_TYPE_SAMPLES_QUERY, { locale });
  if (!data) throw new Error("Home product types are unavailable");
  const seen = new Set<string>();
  const samples: HomeTypeSampleNode[] = [];
  for (const group of Object.values(data as Record<string, { nodes: HomeTypeSampleNode[] }>)) {
    for (const node of group?.nodes ?? []) {
      if (!node?.handle || seen.has(node.handle) || node.tags?.includes("example")) continue;
      seen.add(node.handle);
      samples.push(node);
    }
  }
  return samples;
}
