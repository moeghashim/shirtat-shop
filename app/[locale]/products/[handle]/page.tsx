import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { MetaViewContent } from "@/components/analytics/meta-view";
import { ProductViewedTracker } from "@/components/analytics/trackers";
import { AlsoLikeRow, MoreFromDesignRow } from "@/components/product-detail/pdp-extras";
import {
  ProductDetailSection,
  ProductDetailSkeleton,
} from "@/components/product-detail/product-detail-section";
import { RecentlyViewedRecorder } from "@/components/product-detail/recently-viewed";
import { SourceClipsSection } from "@/components/product-detail/source-clips";
import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { CUSTOM_HOODIE_HANDLE, CUSTOM_MUG_HANDLE, CUSTOM_TEE_HANDLE } from "@/lib/custom/products";
import { localizePath } from "@/lib/i18n";
import { describeProductImage, productDocumentTitle } from "@/lib/i18n/product";
import { getCommerceLocale, getLocale } from "@/lib/i18n/server";
import {
  buildProductUrl,
  defaultSelectedOptions,
  findListedVariant,
  findLoadedVariant,
  getSelectedColor,
  hasColorImagePartitioning,
  imageColorNames,
  parseSelectedOptions,
  toSelectedOptionList,
} from "@/lib/product";
import { getProduct, getSearchIndexProducts } from "@/lib/product/server";
import { getProductSource } from "@/lib/product/source-clips";
import { type SelectedOptions } from "@/lib/product/types";
import type { ProductVariant } from "@/lib/product/types";
import { buildAlternates, buildOpenGraph, siteOgImages } from "@/lib/seo";
import { fetchProductVariant } from "@/lib/shopify/operations/products/server";
import { PLACEHOLDER_HANDLE } from "@/lib/static-params";

async function buildProductMetadata(
  handle: string,
  searchParams: Record<string, string | string[] | undefined>,
): Promise<Metadata> {
  const locale = await getLocale();
  const product = await getProduct({
    handle,
    locale: await getCommerceLocale(),
  });
  if (!product) notFound();
  const canonicalPath = `/products/${handle}`;
  const color = getSelectedColor(product, parseSelectedOptions(product.options, searchParams));
  const image = color?.image ?? product.featuredImage;
  const images = image
    ? [
        {
          url: image.url,
          ...(image.width > 0 && image.height > 0
            ? { height: image.height, width: image.width }
            : {}),
          alt: describeProductImage({
            altText: image.altText,
            color: color?.option.value ?? imageColorNames(product.options)[image.url],
            locale,
            title: product.title,
          }),
        },
      ]
    : siteOgImages(locale);
  const documentTitle = productDocumentTitle(product.seo.title, locale);
  return {
    title: { absolute: documentTitle },
    description: product.seo.description,
    alternates: buildAlternates({
      locale,
      markdown: true,
      pathname: canonicalPath,
    }),
    openGraph: buildOpenGraph({
      locale: await getLocale(),
      title: documentTitle,
      description: product.seo.description,
      url: color ? buildProductUrl(handle, [color.option]) : canonicalPath,
      images,
    }),
    twitter: {
      card: "summary_large_image",
      title: documentTitle,
      description: product.seo.description,
      images,
    },
  };
}

export async function generateStaticParams() {
  try {
    const { products } = await getSearchIndexProducts({ limit: 1 });
    const first = products[0];
    return [{ handle: first ? first.handle : PLACEHOLDER_HANDLE }];
  } catch {
    return [{ handle: PLACEHOLDER_HANDLE }];
  }
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[locale]/products/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) return {};
  return buildProductMetadata(handle, (await searchParams) ?? {});
}

export default function ProductPage({
  params,
  searchParams,
}: PageProps<"/[locale]/products/[handle]">) {
  return (
    <Page className="pt-0">
      <Container className="bg-background min-h-dvh">
        <Sections>
          <Suspense fallback={<ProductDetailSkeleton />}>
            <ProductPageContent params={params} searchParams={searchParams} />
          </Suspense>
        </Sections>
      </Container>
    </Page>
  );
}

async function ProductPageContent({
  params,
  searchParams,
}: Pick<PageProps<"/[locale]/products/[handle]">, "params" | "searchParams">) {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) notFound();
  const locale = await getLocale();
  const commerce = await getCommerceLocale();
  if (
    handle === CUSTOM_TEE_HANDLE ||
    handle === CUSTOM_MUG_HANDLE ||
    handle === CUSTOM_HOODIE_HANDLE
  )
    permanentRedirect(
      `${localizePath(locale, "/design")}${handle === CUSTOM_MUG_HANDLE ? "?product=mug" : handle === CUSTOM_HOODIE_HANDLE ? "?product=hoodie" : ""}`,
    );
  const product = await getProduct({
    handle,
    locale: commerce,
  });
  if (!product) notFound();

  // Keep selection separate from the variant query so the static shell stays coherent and the picker never waits on Shopify.
  const selectedOptionsPromise: Promise<SelectedOptions> = searchParams.then(
    (resolvedSearchParams) => ({
      ...defaultSelectedOptions(product),
      ...parseSelectedOptions(product.options, resolvedSearchParams ?? {}),
    }),
  );
  const variantPromise: Promise<ProductVariant | undefined> = searchParams.then(
    async (resolvedSearchParams) => {
      const urlOptions = parseSelectedOptions(product.options, resolvedSearchParams ?? {});
      if (Object.keys(urlOptions).length === 0) return product.defaultVariant;
      const selectedOptions = { ...defaultSelectedOptions(product), ...urlOptions };
      // A complete variant list answers any combination the product has, as fresh as the cached product.
      const listedVariant = findListedVariant(product, selectedOptions);
      if (listedVariant) return listedVariant;
      // With no variant for sale and one gallery for every variant, the cached product answers the selection; a restock shows once that cache refreshes.
      if (!product.availableForSale && !hasColorImagePartitioning(product.options)) {
        const loadedVariant = findLoadedVariant(product, selectedOptions);
        if (loadedVariant) return loadedVariant;
      }
      // Uncached: past 250 variants the list is partial, and Shopify picks the variant for a combination the product lacks.
      return fetchProductVariant({
        handle,
        locale: commerce,
        selectedOptions: toSelectedOptionList(selectedOptions),
      });
    },
  );
  return (
    <>
      <Suspense fallback={null}>
        <ProductViewedTracker
          product={{
            handle: product.handle,
            id: product.id,
            title: product.title,
            vendor: product.vendor,
          }}
          variantPromise={variantPromise}
        />
        {process.env.NEXT_PUBLIC_META_PIXEL_ID ? (
          <MetaViewContent
            product={{ id: product.id, title: product.title }}
            variantPromise={variantPromise}
          />
        ) : null}
      </Suspense>
      <RecentlyViewedRecorder
        product={{
          featuredImage: product.featuredImage,
          handle: product.handle,
          id: product.id,
          price: product.price,
          title: product.title,
        }}
      />
      <ProductDetailSection
        product={product}
        selectedOptionsPromise={selectedOptionsPromise}
        variantPromise={variantPromise}
      />
      <ProductSourceClips
        handle={handle}
        isArabic={String(locale).toLowerCase().startsWith("ar")}
      />
      <Suspense fallback={null}>
        <MoreFromDesignRow
          handle={handle}
          isArabic={String(locale).toLowerCase().startsWith("ar")}
          locale={commerce}
        />
      </Suspense>
      <Suspense fallback={null}>
        <AlsoLikeRow
          handle={handle}
          isArabic={String(locale).toLowerCase().startsWith("ar")}
          locale={commerce}
        />
      </Suspense>
    </>
  );
}

async function ProductSourceClips({ handle, isArabic }: { handle: string; isArabic: boolean }) {
  const source = await getProductSource(handle);
  if (!source) return null;
  return (
    <SourceClipsSection
      clips={source.clips}
      dir={isArabic ? "rtl" : "ltr"}
      heading={isArabic ? "من أين جاءت" : "Where it\u2019s from"}
      line={
        (isArabic ? source.noteAr : source.noteEn) ??
        (isArabic ? "العبارة مأخوذة من هذه المقاطع." : "The phrase comes from these clips.")
      }
      playLabel={isArabic ? "تشغيل المقطع" : "Play clip"}
    />
  );
}
