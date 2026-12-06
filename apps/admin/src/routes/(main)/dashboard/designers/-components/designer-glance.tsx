import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";

import { DashboardCard, SectionHeader, StatCard } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";

import type { DesignersView } from "../../../../../../../../lib/admin-api/types.ts";
import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import type { DesignReviewStatus } from "../../../../../../../../lib/creators/types.ts";
import { langSearch, money, useDesignLocale, useText } from "./copy";
import { DesignDecision } from "./design-decision";
import { type DesignFilter, designerGlance, designInFilter } from "./designer-stats";
import type { ActionNotice } from "./use-designer-action";
import { fileUrl, stamp } from "./use-designer-action";

function previewSrc(pathname: string): string {
  if (pathname.startsWith("/") || pathname.startsWith("data:")) return pathname;
  return fileUrl(pathname);
}

function statusCopy(review: DesignReviewStatus): "approved" | "declined" | "pendingReview" {
  if (review === "approved") return "approved";
  if (review === "declined") return "declined";
  return "pendingReview";
}

export function DesignerStats({ asOf, view }: { asOf: string; view: DesignersView }) {
  const locale = useDesignLocale();
  const t = useText();
  const glance = designerGlance(view, asOf);
  const cash = (value: number | null) => {
    if (value === null) return t("notAvailable");
    return <span dir="ltr">{money(locale, value)}</span>;
  };
  const units = (value: number | null) => (value === null ? t("notAvailable") : String(value));
  const salesHelp = view.performance.salesUnavailable ? t("salesUnavailable") : t("salesWindowHelp");
  const keep = (search: Record<string, unknown> = {}) => langSearch(locale, search);
  const rest: { label: string; value: ReactNode }[] = [
    { label: t("designersTotal"), value: String(glance.total) },
    {
      label: t("designersActive"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ show: "approved" })}
          to="/dashboard/designers"
        >
          {glance.active}
        </Link>
      ),
    },
    {
      label: t("pendingApplications"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ show: "pending" })}
          to="/dashboard/designers"
        >
          {glance.pendingApplications}
        </Link>
      ),
    },
    {
      label: t("emailsQueued"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          hash="applications-heading"
          search={keep()}
          to="/dashboard/designers"
        >
          {glance.emailsQueued}
        </Link>
      ),
    },
    {
      label: t("designsApproved"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ status: "approved" })}
          to="/dashboard/designs"
        >
          {glance.approved}
        </Link>
      ),
    },
    {
      label: t("designsDeclined"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ status: "declined" })}
          to="/dashboard/designs"
        >
          {glance.declined}
        </Link>
      ),
    },
    {
      label: t("designsNew"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ status: "recent" })}
          to="/dashboard/designs"
        >
          {glance.newDesigns}
        </Link>
      ),
    },
    {
      label: t("designsLive"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          search={keep({ status: "live" })}
          to="/dashboard/designs"
        >
          {glance.live}
        </Link>
      ),
    },
    { label: t("units30"), value: units(glance.units30) },
    { label: t("royalties30"), value: cash(glance.royalties30Usd) },
    { label: t("unitsRecorded"), value: units(glance.unitsRecorded) },
    { label: t("royaltiesRecorded"), value: cash(glance.royaltiesRecordedUsd) },
    {
      label: t("payoutEligible"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          hash="commission-ledger"
          search={keep()}
          to="/dashboard/designers"
        >
          {cash(glance.payableUsd)}
        </Link>
      ),
    },
    {
      label: t("payoutPaid"),
      value: (
        <Link
          className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
          hash="commission-ledger"
          search={keep()}
          to="/dashboard/designers"
        >
          <span dir="ltr">{money(locale, glance.paidUsd)}</span>
        </Link>
      ),
    },
  ];
  return (
    <section
      className="grid min-w-0 grid-cols-1 gap-4"
      dir={locale === "ar" ? "rtl" : "ltr"}
      id="designer-glance"
      lang={locale}
    >
      <h2 className="text-base font-medium tracking-tight">{t("glance")}</h2>
      <div className="grid min-w-0 gap-3 md:grid-cols-3">
        <StatCard
          help={t("waitingDescription")}
          label={t("designsWaiting")}
          value={
            <Link
              className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
              search={keep()}
              to="/dashboard/designs"
            >
              {glance.waiting}
            </Link>
          }
        />
        <StatCard
          help={t("payoutHoldHelp")}
          label={t("payoutHold")}
          value={
            <Link
              className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
              hash="commission-ledger"
              search={keep()}
              to="/dashboard/designers"
            >
              {cash(glance.onHoldUsd)}
            </Link>
          }
        />
        <StatCard
          help={t("balanceHelp")}
          label={t("payoutOwed")}
          value={
            <Link
              className="inline-flex min-h-11 min-w-11 items-center justify-center underline"
              hash="commission-ledger"
              search={keep()}
              to="/dashboard/designers"
            >
              {cash(glance.balanceUsd)}
            </Link>
          }
        />
      </div>
      <DashboardCard density="compact">
        <SectionHeader description={salesHelp} title={t("alsoOnTheBooks")} />
        <CardContent>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((item) => (
              <div className="flex items-baseline justify-between gap-3 border-b pb-2" key={item.label}>
                <dt className="text-muted-foreground text-sm">{item.label}</dt>
                <dd className="text-sm font-medium tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </DashboardCard>
    </section>
  );
}

export function DesignStatusList({
  asOf,
  filter,
  notify,
  view,
}: {
  asOf: string;
  filter: DesignFilter;
  notify: (notice: ActionNotice) => void;
  view: DesignersView;
}) {
  const locale = useDesignLocale();
  const t = useText();
  const rows = view.creators.flatMap((creator) =>
    creator.designs.filter((design) => designInFilter(design, filter, asOf)).map((design) => ({ creator, design })),
  );
  rows.sort((a, b) => b.design.createdAt.localeCompare(a.design.createdAt));
  const title = filterTitle(filter, t);
  return (
    <section className="grid gap-4" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      {rows.length === 0 ? <p className="text-sm">{t("nothingInFilter")}</p> : null}
      <ul className="grid gap-4">
        {rows.map(({ creator, design }) => {
          const review = designReviewStatus(design);
          return (
            <li key={`${creator.id}-${design.id}`}>
              <DashboardCard>
                <SectionHeader
                  actions={
                    <Badge variant={review === "declined" ? "destructive" : "secondary"}>{t(statusCopy(review))}</Badge>
                  }
                  description={creator.name}
                  title={<span dir="auto">{design.title || title}</span>}
                />
                <CardContent className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                  <img
                    alt={design.title}
                    className="bg-muted size-40 rounded-md object-contain"
                    height={160}
                    src={previewSrc(design.file.pathname)}
                    width={160}
                  />
                  <div className="grid gap-3 text-sm">
                    <p>
                      <Link
                        className="font-medium underline"
                        params={{ creatorId: creator.id }}
                        to="/dashboard/designers/$creatorId/review"
                      >
                        {t("reviewDesigns")}
                      </Link>
                    </p>
                    <p className="text-muted-foreground">
                      {t("submittedOn").split("{date}")[0]}
                      <span dir="ltr">{stamp(design.createdAt)}</span>
                      {t("submittedOn").split("{date}")[1]}
                    </p>
                    <DesignDecision creatorId={creator.id} design={design} notify={notify} showOpen />
                  </div>
                </CardContent>
              </DashboardCard>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function filterTitle(filter: DesignFilter, t: ReturnType<typeof useText>): string {
  if (filter === "approved") return t("designsApproved");
  if (filter === "declined") return t("designsDeclined");
  if (filter === "live") return t("designsLive");
  return t("designsNew");
}
