import { CollectionThemeFiltersNav } from "@/components/collections/theme-filters-client";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionThemeFacets } from "@/lib/collections/server";
import { CULTURES_HANDLE, themeFilterParam } from "@/lib/collections/theme";
import { getCommerceLocale, getLocale, getT } from "@/lib/i18n/server";

export async function CollectionThemeFilters({ handle }: { handle: string }) {
  const param = themeFilterParam(handle);
  if (!param) return null;
  const [commerce, locale, t] = await Promise.all([getCommerceLocale(), getLocale(), getT()]);
  const facets = await getCollectionThemeFacets({ handle, locale: commerce });
  if (facets.length === 0) return null;
  return (
    <CollectionThemeFiltersNav
      allHref={`/collections/${handle}`}
      allLabel={handle === CULTURES_HANDLE ? t("All cultures") : t("All occasions")}
      facets={facets.map((facet) => ({
        count: facet.count,
        href: facet.href,
        id: facet.id,
        label: locale === "ar" ? facet.labelAr : facet.labelEn,
      }))}
      heading={handle === CULTURES_HANDLE ? t("Culture") : t("Occasion")}
      param={param}
    />
  );
}

export function CollectionThemeFiltersSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-2">
      <Skeleton className="h-5 w-16" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-32 rounded-full" />
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-8 w-32 rounded-full" />
        <Skeleton className="h-8 w-28 rounded-full" />
      </div>
    </div>
  );
}
