import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { DashboardCard, PageHeader, SectionHeader } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";

import type { AdminCreator } from "../../../../../../../../lib/admin-api/types.ts";
import { type DesignLocale, DesignLocaleProvider, langSearch, text } from "../-components/copy";
import { pendingDesignCount } from "../-components/designer-review";
import { loadDesigners } from "../-components/functions";

export const Route = createFileRoute("/(main)/dashboard/designers/$creatorId/")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" } => (search.lang === "ar" ? { lang: "ar" } : {}),
  loader: async () => {
    const auth = await getAuthState();
    const owner = auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    if (!owner) return { designers: null, owner: false };
    return { designers: await loadDesigners(), owner: true };
  },
  component: DesignerPage,
});

function DesignerPage() {
  const { designers, owner } = Route.useLoaderData();
  const { creatorId } = Route.useParams();
  const navigate = useNavigate();
  const { lang } = Route.useSearch();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  const creator = designers?.data?.creators.find((item) => item.id === creatorId);
  const pending = creator ? pendingDesignCount(creator.designs) : 0;
  if (!owner) return <PageHeader description="Designer tools will live here." title="Designer" />;
  let body = <p className="text-sm">{text(locale, "noDesigners")}</p>;
  if (!designers?.data) {
    body = <p className="text-sm">{designers?.error ?? "The storefront could not be reached."}</p>;
  } else if (creator) {
    body = <DesignerActions creator={creator} locale={locale} navigate={navigate} pending={pending} />;
  }
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => {
                  void navigate({
                    params: { creatorId },
                    replace: true,
                    search: locale === "ar" ? {} : { lang: "ar" },
                    to: "/dashboard/designers/$creatorId",
                  });
                }}
                type="button"
                variant="outline"
              >
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" search={langSearch(locale)} to="/dashboard/designers">
                {text(locale, "allDesigners")}
              </Link>
            </div>
          }
          description={creator ? `${creator.email}${creator.handle ? ` · @${creator.handle}` : ""}` : undefined}
          title={creator?.name ?? text(locale, "designerPage")}
        />
        {body}
      </div>
    </DesignLocaleProvider>
  );
}

function DesignerActions({
  creator,
  locale,
  navigate,
  pending,
}: {
  creator: AdminCreator;
  locale: DesignLocale;
  navigate: ReturnType<typeof useNavigate>;
  pending: number;
}) {
  return (
    <DashboardCard>
      <SectionHeader
        actions={<Badge>{text(locale, "pendingCount", { count: pending })}</Badge>}
        description={text(locale, "notifyOff")}
        title={text(locale, "reviewDesigns")}
      />
      <CardContent className="flex flex-wrap gap-3">
        <Button
          onClick={() =>
            void navigate({
              params: { creatorId: creator.id },
              search: langSearch(locale),
              to: "/dashboard/designers/$creatorId/review",
            })
          }
          type="button"
        >
          {text(locale, "reviewDesigns")}
        </Button>
        <Button
          onClick={() =>
            void navigate({
              hash: "commission-ledger",
              search: locale === "ar" ? { lang: "ar" } : {},
              to: "/dashboard/payouts",
            })
          }
          type="button"
          variant="outline"
        >
          {text(locale, "designerLedger")}
        </Button>
      </CardContent>
    </DashboardCard>
  );
}
