import { useState } from "react";

import { Link } from "@tanstack/react-router";

import { DashboardCard, SectionHeader } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";

import type { AdminCreator, AdminDesign } from "../../../../../../../../lib/admin-api/types.ts";
import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import type { DesignReviewStatus } from "../../../../../../../../lib/creators/types.ts";
import { langSearch, useDesignLocale, useText } from "./copy";
import { DesignDecision } from "./design-decision";
import type { ActionNotice } from "./use-designer-action";
import { fileUrl, stamp } from "./use-designer-action";

const RANK: Record<DesignReviewStatus, number> = { approved: 1, declined: 2, pending: 0 };

export function pendingDesignCount(
  designs: readonly { reviewStatus?: string | null; status?: string | null }[],
): number {
  return designs.filter((design) => designReviewStatus(design) === "pending").length;
}

function previewSrc(pathname: string): string {
  if (pathname.startsWith("/") || pathname.startsWith("data:")) return pathname;
  return fileUrl(pathname);
}

function statusCopy(review: DesignReviewStatus): "approved" | "declined" | "pendingReview" {
  if (review === "approved") return "approved";
  if (review === "declined") return "declined";
  return "pendingReview";
}

function ordered(designs: readonly AdminDesign[], filter: "all" | DesignReviewStatus): AdminDesign[] {
  return designs
    .filter((design) => filter === "all" || designReviewStatus(design) === filter)
    .slice()
    .sort((left, right) => {
      const rank = RANK[designReviewStatus(left)] - RANK[designReviewStatus(right)];
      if (rank !== 0) return rank;
      return right.createdAt.localeCompare(left.createdAt);
    });
}

export function DesignerReviewList({ creators }: { creators: readonly AdminCreator[] }) {
  const locale = useDesignLocale();
  const t = useText();
  return (
    <section className="grid gap-3" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <DashboardCard>
        <SectionHeader description={t("reviewByDesignerHelp")} title={t("reviewByDesigner")} />
        <CardContent>
          {creators.length === 0 ? <p className="text-muted-foreground text-sm">{t("noDesigners")}</p> : null}
          <ul className="grid">
            {creators.map((creator) => {
              const pending = pendingDesignCount(creator.designs);
              return (
                <li
                  className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-b-0"
                  key={creator.id}
                >
                  <div className="grid min-w-0 gap-1">
                    <Link
                      className="text-sm font-medium underline"
                      params={{ creatorId: creator.id }}
                      search={langSearch(locale)}
                      to="/dashboard/designers/$creatorId"
                    >
                      <span dir="auto">{creator.name}</span>
                      {creator.handle ? <span dir="ltr"> (@{creator.handle})</span> : null}
                    </Link>
                    <p className="text-muted-foreground text-xs">
                      {t("designsCount", { count: creator.designs.length })}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={pending > 0 ? "default" : "secondary"}>
                      {t("pendingCount", { count: pending })}
                    </Badge>
                    <Button
                      nativeButton={false}
                      render={
                        <Link
                          params={{ creatorId: creator.id }}
                          search={langSearch(locale)}
                          to="/dashboard/designers/$creatorId/review"
                        />
                      }
                      size="sm"
                      variant={pending > 0 ? "default" : "outline"}
                    >
                      {t("reviewDesigns")}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </DashboardCard>
    </section>
  );
}

export function DesignerReview({ creator, notify }: { creator: AdminCreator; notify: (notice: ActionNotice) => void }) {
  const locale = useDesignLocale();
  const t = useText();
  const [filter, setFilter] = useState<"all" | DesignReviewStatus>("all");
  const designs = ordered(creator.designs, filter);
  const filters = [
    ["all", t("filterAll")],
    ["pending", t("pendingReview")],
    ["approved", t("approved")],
    ["declined", t("declined")],
  ] as const;
  return (
    <section className="grid gap-4" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <p className="text-muted-foreground text-sm">{t("reviewDesignsHelp")}</p>
      <fieldset className="flex flex-wrap gap-3">
        <legend className="sr-only">{t("filterAll")}</legend>
        {filters.map(([value, label]) => (
          <label className="flex min-h-6 items-center gap-1 text-sm" key={value}>
            <input
              checked={filter === value}
              className="accent-primary size-4"
              name="design-status"
              onChange={() => setFilter(value)}
              type="radio"
              value={value}
            />
            {label}
          </label>
        ))}
      </fieldset>
      {creator.designs.length === 0 ? <p className="text-sm">{t("noDesigns")}</p> : null}
      {creator.designs.length > 0 && designs.length === 0 ? <p className="text-sm">{t("nothingInFilter")}</p> : null}
      <ul className="grid gap-4">
        {designs.map((design) => {
          const review = designReviewStatus(design);
          return (
            <li key={design.id}>
              <DashboardCard>
                <SectionHeader
                  actions={
                    <Badge variant={review === "declined" ? "destructive" : "secondary"}>{t(statusCopy(review))}</Badge>
                  }
                  title={<span dir="auto">{design.title}</span>}
                />
                <CardContent className="grid gap-4 sm:grid-cols-[10rem_1fr]">
                  <img
                    alt={design.title}
                    className="bg-muted size-40 rounded-md object-contain"
                    height={160}
                    src={previewSrc(design.file.pathname)}
                    width={160}
                  />
                  <div className="grid content-start gap-3 text-sm">
                    <p className="text-muted-foreground">
                      {t("submittedOn").split("{date}")[0]}
                      <span dir="ltr">{stamp(design.createdAt)}</span>
                      {t("submittedOn").split("{date}")[1]}
                    </p>
                    <div className="grid gap-1">
                      <p className="text-muted-foreground text-xs">{t("descriptionEnglish")}</p>
                      <p dir="ltr" lang="en">
                        {design.descriptionEn || "—"}
                      </p>
                    </div>
                    <div className="grid gap-1">
                      <p className="text-muted-foreground text-xs">{t("descriptionArabic")}</p>
                      <p dir="rtl" lang="ar">
                        {design.descriptionAr || "—"}
                      </p>
                    </div>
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
