import type { ReactNode } from "react";

import { Link } from "@tanstack/react-router";

import { DashboardCard, SectionHeader, StatCard } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";

import type { DesignersView } from "../../../../../../../../lib/admin-api/types.ts";
import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import type { DesignReviewStatus } from "../../../../../../../../lib/creators/types.ts";
import { money, useDesignLocale, useText } from "./copy";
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

function Group({ children, note, title }: { children: ReactNode; note?: string; title: string }) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-1">
        <h3 className="text-sm font-medium">{title}</h3>
        {note ? <p className="text-muted-foreground text-sm">{note}</p> : null}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
    </div>
  );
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
  return (
    <section className="grid gap-4" dir={locale === "ar" ? "rtl" : "ltr"} id="designer-glance" lang={locale}>
      <SectionHeader description={t("glanceHelp")} title={t("glance")} />
      <Group title={t("designersTotal")}>
        <StatCard density="compact" label={t("designersTotal")} level={3} value={String(glance.total)} />
        <StatCard
          density="compact"
          help={t("designersActiveHelp")}
          label={t("designersActive")}
          level={3}
          value={
            <Link className="underline" search={{ show: "approved" }} to="/dashboard/designers">
              {glance.active}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("pendingApplications")}
          level={3}
          value={
            <Link className="underline" search={{ show: "pending" }} to="/dashboard/designers">
              {glance.pendingApplications}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("emailsQueued")}
          level={3}
          value={
            <Link className="underline" hash="applications-heading" to="/dashboard/designers">
              {glance.emailsQueued}
            </Link>
          }
        />
      </Group>
      <Group title={t("designReviewTitle")}>
        <StatCard
          density="compact"
          label={t("designsWaiting")}
          level={3}
          value={
            <Link className="underline" to="/dashboard/designs">
              {glance.waiting}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("designsApproved")}
          level={3}
          value={
            <Link className="underline" search={{ status: "approved" }} to="/dashboard/designs">
              {glance.approved}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("designsDeclined")}
          level={3}
          value={
            <Link className="underline" search={{ status: "declined" }} to="/dashboard/designs">
              {glance.declined}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("designsNew")}
          level={3}
          value={
            <Link className="underline" search={{ status: "recent" }} to="/dashboard/designs">
              {glance.newDesigns}
            </Link>
          }
        />
        <StatCard
          density="compact"
          label={t("designsLive")}
          level={3}
          value={
            <Link className="underline" search={{ status: "live" }} to="/dashboard/designs">
              {glance.live}
            </Link>
          }
        />
      </Group>
      <Group note={salesHelp} title={t("salesHeading")}>
        <StatCard density="compact" label={t("units30")} level={3} value={units(glance.units30)} />
        <StatCard density="compact" label={t("royalties30")} level={3} value={cash(glance.royalties30Usd)} />
        <StatCard density="compact" label={t("unitsRecorded")} level={3} value={units(glance.unitsRecorded)} />
        <StatCard
          density="compact"
          label={t("royaltiesRecorded")}
          level={3}
          value={cash(glance.royaltiesRecordedUsd)}
        />
      </Group>
      <Group title={t("payoutsHeading")}>
        <StatCard
          density="compact"
          help={t("payoutHoldHelp")}
          label={t("payoutHold")}
          level={3}
          value={
            <Link className="underline" hash="commission-ledger" to="/dashboard/designers">
              {cash(glance.onHoldUsd)}
            </Link>
          }
        />
        <StatCard
          density="compact"
          help={t("balanceHelp")}
          label={t("payoutOwed")}
          level={3}
          value={
            <Link className="underline" hash="commission-ledger" to="/dashboard/designers">
              {cash(glance.balanceUsd)}
            </Link>
          }
        />
        <StatCard
          density="compact"
          help={t("payoutEligibleHelp")}
          label={t("payoutEligible")}
          level={3}
          value={
            <Link className="underline" hash="commission-ledger" to="/dashboard/designers">
              {cash(glance.payableUsd)}
            </Link>
          }
        />
        <StatCard
          density="compact"
          help={t("payoutPaidHelp")}
          label={t("payoutPaid")}
          level={3}
          value={
            <Link className="underline" hash="commission-ledger" to="/dashboard/designers">
              <span dir="ltr">{money(locale, glance.paidUsd)}</span>
            </Link>
          }
        />
      </Group>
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
