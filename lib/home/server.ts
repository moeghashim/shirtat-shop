import { cacheLife, cacheTag } from "next/cache";

import { CACHE_TAGS } from "@/lib/cache-tags";
import { shopConfig } from "@/lib/config";
import type { CommerceLocale } from "@/lib/config/types";
import { senatorSlots } from "@/lib/home/senator";
import type { SenatorSlot } from "@/lib/home/senator";
import { localizeProductTitle } from "@/lib/i18n/product";
import { tagProductCards } from "@/lib/product/server";
import { fetchHomeProducts, fetchHomeTypeSamples } from "@/lib/shopify/operations/home/server";
import { fetchSenatorCampaignProducts } from "@/lib/shopify/operations/products/server";

export interface HomeTypeSample {
  handle: string;
  image: { altText: string | null; url: string } | null;
  productType: string;
  tags: string[];
  title: string;
}

export interface HomeProduct {
  handle: string;
  /** Card gallery: featured image first, then the hover image (design art, else on-model photo, else next image). */
  gallery: { altText: string; height: number; url: string; width: number }[];
  image: { altText: string | null; url: string } | null;
  price: { amount: string; currencyCode: string };
  productType: string;
  tags: string[];
  title: string;
}

function storefrontConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN &&
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
  );
}

/** Active products visible to the storefront, newest first (homepage new arrivals). */
export async function getHomeProducts(
  locale: CommerceLocale = shopConfig.localization,
): Promise<HomeProduct[]> {
  if (!storefrontConfigured()) return [];
  return readHomeProducts(locale);
}

async function readHomeProducts(locale: CommerceLocale): Promise<HomeProduct[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("products", "products-index");

  return (await fetchHomeProducts(locale))
    .filter((product) => !product.tags.includes("example"))
    .map((product) => ({
      gallery: homeGallery(
        product.featuredImage,
        product.media.nodes.flatMap((node) =>
          "image" in node && node.image ? [{ image: node.image }] : [],
        ),
      ),
      handle: product.handle,
      image: product.featuredImage,
      price: product.priceRange.minVariantPrice,
      productType: product.productType,
      tags: product.tags,
      title: product.title,
    }));
}

/** One storefront product per type, not only the newest hundred products. */
export async function getHomeTypeSamples(
  locale: CommerceLocale = shopConfig.localization,
): Promise<HomeTypeSample[]> {
  if (!storefrontConfigured()) return [];
  return readHomeTypeSamples(locale);
}

async function readHomeTypeSamples(locale: CommerceLocale): Promise<HomeTypeSample[]> {
  "use cache: remote";
  cacheLife("hours");
  cacheTag("products", "products-index");

  return (await fetchHomeTypeSamples(locale)).map((node) => ({
    handle: node.handle,
    image: node.featuredImage,
    productType: node.productType,
    tags: node.tags,
    title: node.title,
  }));
}

const DESIGN_ALT = /\b(design|artwork|calligraphy)\b/i;
const LIFESTYLE_ALT = /\bmodel wearing\b/i;

export async function getSenatorCampaignSlots(
  locale: CommerceLocale,
): Promise<SenatorSlot<HomeProduct>[]> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.productsIndex, CACHE_TAGS.collectionHandle("politics"));

  const products = await fetchSenatorCampaignProducts({ locale });
  const slots = senatorSlots(products);
  tagProductCards(slots.flatMap((slot) => (slot.product ? [slot.product] : [])));
  const language = locale.language === "AR" ? "ar" : "en";
  return slots.map((slot) => ({
    id: slot.id,
    label: slot.label,
    product: slot.product
      ? {
          gallery: [],
          handle: slot.product.handle,
          image: slot.product.image
            ? { altText: slot.product.image.altText, url: slot.product.image.url }
            : null,
          price: slot.product.price,
          productType: slot.product.productType,
          tags: slot.product.tags,
          title: localizeProductTitle(slot.product.title, language),
        }
      : null,
  }));
}

function homeGallery(
  featured: { altText: string | null; url: string } | null,
  nodes: {
    image?: { altText: string | null; height: number | null; url: string; width: number | null };
  }[],
): HomeProduct["gallery"] {
  const base = (u: string) => u.split("?")[0];
  const imgs = nodes.flatMap((n) =>
    n.image
      ? [
          {
            altText: n.image.altText ?? "",
            height: n.image.height ?? 1,
            url: n.image.url,
            width: n.image.width ?? 1,
          },
        ]
      : [],
  );
  const first = featured ? imgs.find((i) => base(i.url) === base(featured.url)) : undefined;
  const rest = imgs.filter((i) => i !== first);
  let h = rest.findIndex((i) => DESIGN_ALT.test(i.altText));
  if (h < 0) h = rest.findIndex((i) => LIFESTYLE_ALT.test(i.altText));
  if (h > 0) rest.unshift(...rest.splice(h, 1));
  return first ? [first, ...rest] : rest;
}
