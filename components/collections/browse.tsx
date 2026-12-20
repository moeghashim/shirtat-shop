import { type ReactNode, Suspense } from "react";

import { T } from "@/components/i18n/t";
import { ProductCard } from "@/components/product-card/product-card";
import { ProductsGridSkeleton } from "@/components/product/products-grid";
import { ItemListSchema } from "@/components/schema/collection-schema";
import { browseResultsKey, PRODUCTS_PER_PAGE } from "@/lib/collections";
import type { BrowseResults, BrowseState, SortValue } from "@/lib/collections/types";
import { getLocale } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";

import { BrowsePublisher, CollectionBrowseProvider } from "./collection-browse-provider";
import { CollectionFilters } from "./filters";
import { ClearFiltersLink } from "./filters-client";
import { InfiniteProductGrid } from "./infinite-product-grid";
import { BrowseToolbar } from "./toolbar";

interface BrowseProps {
  path: string;
  resultCount?: ReactNode;
  results: Promise<BrowseResults>;
  sortExclude?: SortValue[];
  state: Promise<BrowseState>;
  storeKey: string;
}

interface CollectionResultsProps {
  emptyDescription?: string;
  results: BrowseResults | Promise<BrowseResults>;
}

interface BrowseResultsGridProps {
  emptyDescription?: string;
  results: BrowseResults;
}

export function Browse({ path, resultCount, results, sortExclude, state, storeKey }: BrowseProps) {
  return (
    <CollectionBrowseProvider handle={storeKey} path={path} state={state}>
      <BrowseToolbar
        filters={<CollectionFilters facets={results.then(({ facets }) => facets)} />}
        resultCount={resultCount}
        sortExclude={sortExclude}
      />
      <Suspense fallback={<BrowseResultsFallback />}>
        <StreamedResultsGrid results={results} />
      </Suspense>
    </CollectionBrowseProvider>
  );
}

export function BrowseResultsFallback() {
  return (
    <ProductsGridSkeleton
      count={PRODUCTS_PER_PAGE}
      className="sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
    />
  );
}

// Renders a collection page's grid under the layout's CollectionBrowseFrame and hands its facets and data search to the layout's toolbar.
export async function CollectionResults({ emptyDescription, results }: CollectionResultsProps) {
  const resolved = await results;
  return (
    <>
      <BrowsePublisher
        culture={resolved.culture}
        dataSearch={resolved.dataSearch}
        facets={resolved.facets}
        occasion={resolved.occasion}
      />
      <BrowseResultsGrid emptyDescription={emptyDescription} results={resolved} />
    </>
  );
}

async function StreamedResultsGrid({ results }: { results: Promise<BrowseResults> }) {
  return <BrowseResultsGrid results={await results} />;
}

async function BrowseResultsGrid({ emptyDescription, results }: BrowseResultsGridProps) {
  const t = await getT();
  const locale = await getLocale();
  const { culture, dataSearch, occasion, pageInfo, products, source } = results;
  if (products.length === 0) {
    const query = source.type === "search" ? source.query : undefined;
    const showQuery = Boolean(query) && !emptyDescription;
    return (
      <div className="py-10 text-center">
        <h2 className="mb-2 text-2xl">
          <T k="No products found" />
        </h2>
        <p className="text-muted-foreground">
          {!dataSearch && emptyDescription
            ? emptyDescription
            : showQuery
              ? t('We couldn\'t find any products matching "{query}"', { query: query ?? "" })
              : t("No products available")}
        </p>
        <ClearFiltersLink
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-input bg-background px-5 text-sm font-medium text-foreground no-underline hover:bg-accent"
          label={t("Clear all filters")}
        />
      </div>
    );
  }
  return (
    <>
      <h2 className="sr-only">{t("Products")}</h2>
      {source.type === "collection" ? (
        <ItemListSchema
          items={products.map((product) => ({
            name: product.title,
            path: `/products/${product.handle}`,
          }))}
          locale={locale}
        />
      ) : null}
      <InfiniteProductGrid
        key={`${JSON.stringify(source)}?${browseResultsKey({ culture, dataSearch, occasion })}`}
        initialPageInfo={pageInfo}
        initialProductIds={products.map((product) => product.id)}
        source={source}
      >
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            loading={index < 5 ? "eager" : "lazy"}
            product={product}
            outOfStockText="Out of Stock"
            quickShopText={t("Choose")}
          />
        ))}
      </InfiniteProductGrid>
    </>
  );
}
