import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { z } from "zod";

import { FunnelScreen } from "@/screens/ads/funnel-screen";

const funnelSearchSchema = z.object({
  asOf: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  period: z.enum(["14", "today"]).optional(),
});

const loadFunnel = createServerFn({ method: "GET" })
  .validator((input: unknown) => funnelSearchSchema.parse(input ?? {}))
  .handler(async ({ data }) => {
    const { requireOwnerActor } = await import("@/server/shirtat/storefront.server");
    await requireOwnerActor();
    const { readFunnelDashboard } = await import("@/server/ads/funnel/read.server");
    return readFunnelDashboard(data.asOf);
  });

export const Route = createFileRoute("/ads/funnel")({
  validateSearch: (search) => funnelSearchSchema.parse(search),
  head: () => ({
    meta: [{ title: "Shirtat ads funnel" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => loadFunnel({ data: deps }),
  component: AdsFunnelRoute,
});

function AdsFunnelRoute() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const period = search.period === "today" ? "Today" : "14 days";

  return (
    <FunnelScreen
      availableDates={data.availableDates}
      mode={data.mode}
      onAsOf={(asOf) => {
        void navigate({
          search: (prev) => {
            const next = { ...prev };
            if (asOf) next.asOf = asOf;
            else delete next.asOf;
            return next;
          },
          to: "/ads/funnel",
        });
      }}
      onPeriod={(next) => {
        void navigate({
          search: (prev) => ({
            ...prev,
            period: next === "Today" ? "today" : "14",
          }),
          to: "/ads/funnel",
        });
      }}
      period={period}
      selectedAsOf={search.asOf ?? data.asOf}
      snapshot={data.snapshot}
      updatedAt={data.updatedAt}
    />
  );
}
