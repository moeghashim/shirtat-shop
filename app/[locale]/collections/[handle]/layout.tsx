import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  CollectionDetailSkeleton,
  CollectionLayout,
} from "@/components/collections/collection-page";
import { categoryCollection } from "@/lib/collections/categories";
import { getCollection, getCollections } from "@/lib/collections/server";
import { getCommerceLocale, getLocale } from "@/lib/i18n/server";
import { PLACEHOLDER_HANDLE } from "@/lib/static-params";

// One handle, as on the product page, so build work does not grow with the catalog; other collections render on first request.
export async function generateStaticParams() {
  try {
    const collections = await getCollections({ limit: 1 });
    const first = collections[0];
    return [{ handle: first ? first.handle : PLACEHOLDER_HANDLE }];
  } catch {
    return [{ handle: PLACEHOLDER_HANDLE }];
  }
}

export default function CollectionHandleLayout({
  children,
  params,
}: LayoutProps<"/[locale]/collections/[handle]">) {
  return (
    <Suspense fallback={<CollectionDetailSkeleton />}>
      <CollectionHandleLayoutContent params={params}>{children}</CollectionHandleLayoutContent>
    </Suspense>
  );
}

async function CollectionHandleLayoutContent({
  children,
  params,
}: Pick<LayoutProps<"/[locale]/collections/[handle]">, "children" | "params">) {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) notFound();
  const locale = await getLocale();
  const collection =
    (await getCollection({
      handle,
      locale: await getCommerceLocale(),
    })) ?? categoryCollection(handle, locale);
  if (!collection) notFound();

  return (
    <CollectionLayout collection={collection} handle={handle}>
      {children}
    </CollectionLayout>
  );
}
