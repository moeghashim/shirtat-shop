import { Link } from "@tanstack/react-router";

import { DashboardCard, SectionHeader } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";

import type { DesignersView } from "../../../../../../../../lib/admin-api/types.ts";
import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import type { DesignReviewStatus } from "../../../../../../../../lib/creators/types.ts";
import { useDesignLocale, useText } from "./copy";
import { DesignDecision } from "./design-decision";
import { type DesignFilter, designInFilter } from "./designer-stats";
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
