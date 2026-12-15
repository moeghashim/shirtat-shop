import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { requireAppRoute } from "@/lib/auth/app-route";
import { isOwner } from "@/lib/auth/roles";
import type { AdsLocale } from "@/screens/ads/copy";
import { AdsScreen } from "@/screens/ads/screen";
import type { AdsRange } from "@/server/ads/read.server";

const RANGE_DAYS = { 7: "7", 28: "28", 90: "90" } as const;

function adsSearch(search: unknown): { lang?: "ar"; range?: 7 | 28 | 90 } {
  const record = typeof search === "object" && search !== null ? (search as Record<string, unknown>) : {};
  const text = typeof record.range === "number" ? String(record.range) : record.range;
  const bare = typeof text === "string" ? text.replaceAll('"', "") : "";
  const range = bare === "7" || bare === "28" || bare === "90" ? (Number(bare) as 7 | 28 | 90) : undefined;
  return { lang: record.lang === "ar" ? "ar" : undefined, range };
}

const loadAds = createServerFn({ method: "GET" })
  .validator(adsSearch)
  .handler(async ({ data }) => {
    const { readAdsDashboard } = await import("@/server/ads/read.server");
    return readAdsDashboard(RANGE_DAYS[data.range ?? 7]);
  });

export const Route = createFileRoute("/ads")({
  validateSearch: adsSearch,
  head: () => ({
    meta: [{ title: "Shirtat ads performance" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  beforeLoad: async ({ location }) => {
    const app = await requireAppRoute({ location });
    if (app.auth.mode === "auth" && app.auth.user && !isOwner(app.auth.user)) {
      throw redirect({ to: "/unauthorized" });
    }
    return { app };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => loadAds({ data: deps }),
  component: AdsRoute,
});

function AdsRoute() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const locale: AdsLocale = search.lang === "ar" ? "ar" : "en";
  const range: AdsRange = RANGE_DAYS[search.range ?? 7];
  return (
    <AdsScreen
      data={data}
      locale={locale}
      onLocale={() => {
        void navigate({
          search: (prev) => {
            const next = { ...prev };
            if (locale === "en") next.lang = "ar";
            else delete next.lang;
            return next;
          },
          to: "/ads",
        });
      }}
      onRange={(next) => {
        void navigate({
          search: (prev) => ({ ...prev, range: Number(next) as 7 | 28 | 90 }),
          to: "/ads",
        });
      }}
      range={range}
    />
  );
}
