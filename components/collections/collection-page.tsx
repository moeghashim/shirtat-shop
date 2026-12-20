import { type ReactNode, Suspense } from "react";

import { CollectionViewedTracker } from "@/components/analytics/trackers";
import { BrowseResultsFallback } from "@/components/collections/browse";
import { CollectionBuyingGuide } from "@/components/collections/buying-guide";
import { CollectionBrowseFrame } from "@/components/collections/collection-browse-provider";
import { CollectionFiltersSkeleton } from "@/components/collections/filters";
import { PublishedCollectionFilters } from "@/components/collections/filters-client";
import {
  CollectionThemeFilters,
  CollectionThemeFiltersSkeleton,
} from "@/components/collections/theme-filters";
import { BrowseFallback, BrowseToolbar } from "@/components/collections/toolbar";
import { BreadcrumbSchema } from "@/components/schema/breadcrumb-schema";
import { CollectionSchema } from "@/components/schema/collection-schema";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { Skeleton } from "@/components/ui/skeleton";
import { collectionLeads } from "@/lib/collections/categories";
import { themeFilterParam } from "@/lib/collections/theme";
import type { Collection, SortValue } from "@/lib/collections/types";
import { getLocale, getT } from "@/lib/i18n/server";

interface CatalogBrowseLayoutProps {
  children: ReactNode;
  header: ReactNode;
  path: string;
  sortExclude?: SortValue[];
  storeKey: string;
  tracker?: ReactNode;
}

interface CollectionLayoutProps {
  children: ReactNode;
  collection: Collection;
  handle: string;
  sortExclude?: SortValue[];
}

// Header, toolbar, and filter sheet shared by collection and designer catalogs.
export function CatalogBrowseLayout({
  children,
  header,
  path,
  sortExclude,
  storeKey,
  tracker,
}: CatalogBrowseLayoutProps) {
  return (
    <>
      {tracker}
      <Page className="pt-2.5 md:pt-10">
        <Container>
          <Sections className="gap-5">
            {header}
            <CollectionBrowseFrame handle={storeKey} path={path}>
              {themeFilterParam(storeKey) ? (
                <Suspense fallback={<CollectionThemeFiltersSkeleton />}>
                  <CollectionThemeFilters handle={storeKey} />
                </Suspense>
              ) : null}
              <BrowseToolbar
                filters={<PublishedCollectionFilters fallback={<CollectionFiltersSkeleton />} />}
                sortExclude={sortExclude}
              />
              {children}
            </CollectionBrowseFrame>
          </Sections>
        </Container>
      </Page>
    </>
  );
}

// The static and refine routes share this layout, so the header, toolbar, and filter sheet stay mounted when a filter switches between them.
export function CollectionLayout({
  children,
  collection,
  handle,
  sortExclude,
}: CollectionLayoutProps) {
  return (
    <CatalogBrowseLayout
      header={<CollectionHeader collection={collection} handle={handle} />}
      path={`/collections/${handle}`}
      sortExclude={sortExclude}
      storeKey={handle}
      tracker={
        collection.id ? (
          <CollectionViewedTracker collection={{ handle: collection.handle, id: collection.id }} />
        ) : null
      }
    >
      {children}
      <CollectionBuyingGuide handle={handle} />
    </CatalogBrowseLayout>
  );
}

interface CollectionBrowseBoundaryProps {
  children: ReactNode;
}

// Wraps every collection page's results; the first filter from the default view shows this grid skeleton while the refine route loads, and later changes keep the current grid.
export function CollectionBrowseBoundary({ children }: CollectionBrowseBoundaryProps) {
  return <Suspense fallback={<BrowseResultsFallback />}>{children}</Suspense>;
}

// The static default view otherwise renders from the client cache for any search string; reading search params makes the router ask the server, which proxy.ts rewrites to the refine route.
export function SearchParamsProbe({ searchParams }: { searchParams: Promise<unknown> }) {
  return (
    <Suspense fallback={null}>
      <SearchParamsRead searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchParamsRead({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams;
  return null;
}

export function CollectionDetailSkeleton() {
  return (
    <Page aria-busy="true" className="pt-2.5 md:pt-10">
      <Container>
        <Sections className="gap-5">
          <div className="grid gap-2.5">
            <Skeleton className="h-9 w-64 sm:h-10 md:h-12 md:w-80" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
          <BrowseFallback />
        </Sections>
      </Container>
    </Page>
  );
}

/** Inline [[/path|label]] markers in collection leads become internal links. */
function LeadSentence({ text }: { text: string }) {
  const parts = text.split(/(\[\[\/[^\]|]+\|[^\]]+\]\])/g);
  return (
    <p className="max-w-3xl leading-6 text-muted-foreground">
      {parts.map((part) => {
        const match = /^\[\[(\/[^\]|]+)\|([^\]]+)\]\]$/.exec(part);
        if (!match) return part;
        const href = match[1] ?? "/";
        const label = match[2] ?? "";
        return (
          <Link className="underline underline-offset-4" href={href} key={`${href}:${label}`}>
            {label}
          </Link>
        );
      })}
    </p>
  );
}

async function CollectionHeader({
  collection,
  handle,
}: {
  collection: Collection;
  handle: string;
}) {
  const locale = await getLocale();
  const t = await getT();
  const { title, description, updatedAt } = collection;
  const leads = collectionLeads(handle, locale) ?? (description ? [description] : []);

  const breadcrumbItems = [
    { name: t("Home"), path: "/" },
    { name: title, path: `/collections/${handle}` },
  ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbItems} />
      <CollectionSchema collection={{ handle, title, description, updatedAt }} />
      <div className="grid gap-3">
        <h1 className="text-3xl sm:text-4xl md:text-5xl">
          <Link href={`/collections/${handle}`}>{title}</Link>
        </h1>
        {leads.map((sentence) => (
          <LeadSentence key={sentence} text={sentence} />
        ))}
      </div>
    </>
  );
}
