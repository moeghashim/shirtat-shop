import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";

import { DashboardCard, PageHeader, SectionHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CardContent } from "@/components/ui/card";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";
import { loadReviewInboxPreview } from "@/server/shirtat/review-inbox";

import type { DesignLocale } from "./-components/copy";
import { DesignersAdmin } from "./-components/designers-admin";
import { loadDesigners } from "./-components/functions";
import { InviteCard } from "./-components/invite-card";

export const Route = createFileRoute("/(main)/dashboard/designers")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar"; show?: "approved" | "pending" | "rejected" } => {
    const show = search.show;
    const lang = search.lang === "ar" ? ("ar" as const) : undefined;
    const next: { lang?: "ar"; show?: "approved" | "pending" | "rejected" } = {};
    if (show === "pending" || show === "approved" || show === "rejected") next.show = show;
    if (lang) next.lang = lang;
    return next;
  },
  loader: async () => {
    const auth = await getAuthState();
    const demo = auth.mode === "demo";
    const owner = demo || Boolean(auth.user && isOwner(auth.user));
    const asOf = new Date().toISOString();
    if (!owner) return { asOf, demo, designers: null, owner, sample: false };
    const designers = await loadDesigners();
    return {
      asOf,
      demo,
      designers,
      owner,
      sample: Boolean(designers.data) && (await loadReviewInboxPreview()) !== null,
    };
  },
  component: DesignersPage,
});

function DesignersPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { asOf, demo, designers, owner, sample } = Route.useLoaderData();
  const navigate = useNavigate();
  const { lang, show } = Route.useSearch();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  if (pathname !== "/dashboard/designers" && pathname !== "/dashboard/designers/") return <Outlet />;
  if (!owner) {
    return (
      <div className="grid gap-6">
        <PageHeader title="Designers" description="Designer tools will live here." />
        <DashboardCard>
          <SectionHeader title="Coming next" description="No designer tools are wired up yet." />
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Your designer dashboard is on shirtat.co for now:{" "}
              <a className="underline" href="https://shirtat.co/creators/dashboard">
                shirtat.co/creators/dashboard
              </a>
              .
            </p>
          </CardContent>
        </DashboardCard>
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      {designers?.data ? (
        <DesignersAdmin
          asOf={asOf}
          locale={locale}
          onLocale={(next) => {
            void navigate({
              replace: true,
              search: (prev) => {
                const nextSearch = { ...prev };
                if (next === "ar") nextSearch.lang = "ar";
                else delete nextSearch.lang;
                return nextSearch;
              },
              to: "/dashboard/designers",
            });
          }}
          sample={sample}
          show={show === "pending" || show === "approved" || show === "rejected" ? show : "all"}
          view={designers.data}
        />
      ) : (
        <>
          <PageHeader title="Designers" description="Applications, approvals and designer sales from shirtat.co." />
          <Alert variant="destructive">
            <AlertTitle>Designer data did not load</AlertTitle>
            <AlertDescription>{designers?.error ?? "The storefront could not be reached."}</AlertDescription>
          </Alert>
        </>
      )}
      {demo ? (
        <p className="text-muted-foreground text-sm">
          Invites turn on when BETTER_AUTH_SECRET and DATABASE_URL are set. This local demo stays open.
        </p>
      ) : (
        <InviteCard />
      )}
    </div>
  );
}
