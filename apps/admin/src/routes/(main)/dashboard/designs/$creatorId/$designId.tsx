import { useState } from "react";

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { DashboardCard, PageHeader, SectionHeader, StatCard } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";

import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import { type DesignLocale, DesignLocaleProvider, langSearch, money, text } from "../../designers/-components/copy";
import { DesignDecision } from "../../designers/-components/design-decision";
import { loadDesigners } from "../../designers/-components/functions";
import type { ActionNotice } from "../../designers/-components/use-designer-action";

export const Route = createFileRoute("/(main)/dashboard/designs/$creatorId/$designId")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" } => (search.lang === "ar" ? { lang: "ar" } : {}),
  loader: async () => {
    const auth = await getAuthState();
    const owner = auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    if (!owner) return { designers: null, owner: false };
    return { designers: await loadDesigners(), owner: true };
  },
  component: DesignPage,
});

function DesignPage() {
  const { designers, owner } = Route.useLoaderData();
  const { creatorId, designId } = Route.useParams();
  const { lang } = Route.useSearch();
  const navigate = useNavigate();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const view = designers?.data;
  const creator = view?.creators.find((item) => item.id === creatorId);
  const design = creator?.designs.find((item) => item.id === designId);
  const earnings = view?.ledgers
    .find((item) => item.creatorId === creatorId)
    ?.designs.find((item) => item.designId === designId);
  const review = design ? designReviewStatus(design) : "pending";
  const statusKey = review === "approved" ? "approved" : "pendingReview";
  const statusLabel = review === "declined" ? "declined" : statusKey;
  if (!owner) return <PageHeader description="Designer tools will live here." title="Design" />;
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => {
                  void navigate({
                    params: { creatorId, designId },
                    replace: true,
                    search: locale === "ar" ? {} : { lang: "ar" },
                    to: "/dashboard/designs/$creatorId/$designId",
                  });
                }}
                type="button"
                variant="outline"
              >
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" search={langSearch(locale)} to="/dashboard/designs">
                {text(locale, "designReviewTitle")}
              </Link>
            </div>
          }
          description={creator ? `${creator.name}${creator.handle ? ` (@${creator.handle})` : ""}` : undefined}
          title={design?.title ?? text(locale, "designPage")}
        />
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? text(locale, "done") : text(locale, "notDone")}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {!view ? (
          <Alert variant="destructive">
            <AlertTitle>Design did not load</AlertTitle>
            <AlertDescription>{designers?.error ?? "The storefront could not be reached."}</AlertDescription>
          </Alert>
        ) : null}
        {view && (!design || !creator) ? <p className="text-sm">{text(locale, "emptyReview")}</p> : null}
        {design && creator ? (
          <>
            <DashboardCard>
              <SectionHeader
                actions={
                  <Badge variant={designReviewStatus(design) === "declined" ? "destructive" : "secondary"}>
                    {text(locale, statusLabel)}
                  </Badge>
                }
                description={text(locale, "notifyOff")}
                title={text(locale, "designPage")}
              />
              <CardContent className="grid gap-4">
                <DesignDecision creatorId={creator.id} design={design} notify={setNotice} />
                {design.declineReason ? (
                  <p className="text-sm" dir="auto">
                    {design.declineReason}
                  </p>
                ) : null}
              </CardContent>
            </DashboardCard>
            <section className="grid gap-3">
              <SectionHeader description={text(locale, "byDesignHelp")} title={text(locale, "byDesign")} />
              <div className="grid gap-3 sm:grid-cols-3">
                <StatCard
                  density="compact"
                  label={text(locale, "unitsSold")}
                  level={3}
                  value={<span dir="ltr">{earnings?.units ?? 0}</span>}
                />
                <StatCard
                  density="compact"
                  label={text(locale, "commission")}
                  level={3}
                  value={<span dir="ltr">{money(locale, earnings?.commissionUsd ?? 0)}</span>}
                />
                <StatCard
                  density="compact"
                  label={text(locale, "refunds")}
                  level={3}
                  value={<span dir="ltr">{money(locale, earnings?.refundCommissionUsd ?? 0)}</span>}
                />
              </div>
              {earnings?.unlisted ? (
                <p className="text-muted-foreground text-sm">{text(locale, "notOnProduct")}</p>
              ) : null}
              <p className="text-sm">
                <Link
                  className="underline"
                  hash="commission-ledger"
                  search={locale === "ar" ? { lang: "ar" } : {}}
                  to="/dashboard/payouts"
                >
                  {text(locale, "designerLedger")}
                </Link>
              </p>
            </section>
          </>
        ) : null}
      </div>
    </DesignLocaleProvider>
  );
}
