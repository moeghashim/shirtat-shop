import { DashboardCard, SectionHeader } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";

import type { WaitingReviewItem } from "../../../../../../../../lib/admin-api/types.ts";
import { useDesignLocale, useText } from "./copy";
import { DesignDecision } from "./design-decision";
import { fileUrl, stamp } from "./use-designer-action";

function thumbSrc(filePath: string | null): string | null {
  if (!filePath) return null;
  if (filePath.startsWith("/") || filePath.startsWith("data:")) return filePath;
  return fileUrl(filePath);
}

export function ReviewInbox({
  items,
  notify,
  sample = false,
}: {
  items: readonly WaitingReviewItem[];
  notify: (notice: { ok: boolean; text: string }) => void;
  sample?: boolean;
}) {
  const locale = useDesignLocale();
  const t = useText();
  let description = t("waitingDescription");
  if (sample) description = t("sampleReview");
  else if (items.length) description = t("waitingCount", { count: items.length });
  return (
    <section
      aria-labelledby="waiting-for-review-heading"
      className="grid scroll-mt-24 gap-3"
      dir={locale === "ar" ? "rtl" : "ltr"}
      id="waiting-for-review"
      lang={locale}
    >
      <DashboardCard>
        <SectionHeader
          actions={items.length ? <Badge>{items.length}</Badge> : null}
          description={description}
          id="waiting-for-review-heading"
          title={t("waitingTitle")}
        />
        <CardContent>
          <p className="text-muted-foreground text-sm">{t("notifyOff")}</p>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("emptyReview")}</p>
          ) : (
            <ul className="grid">
              {items.map((item) => {
                const src = thumbSrc(item.filePath);
                const types = item.typeLabels.length ? item.typeLabels.join(", ") : "—";
                return (
                  <li className="grid gap-3 border-b py-3 last:border-b-0" key={item.designId}>
                    <div className="flex items-start gap-3">
                      {src ? (
                        <img
                          alt=""
                          className="bg-muted size-20 shrink-0 rounded-md object-cover"
                          height={80}
                          src={src}
                          width={80}
                        />
                      ) : (
                        <span aria-hidden className="bg-muted size-20 shrink-0 rounded-md" />
                      )}
                      <div className="grid min-w-0 flex-1 gap-1 text-sm">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-medium" dir="auto">
                            {item.designerName}
                            {item.designerHandle ? <span dir="ltr"> (@{item.designerHandle})</span> : null}
                          </span>
                          <Badge variant="secondary">{t("pendingReview")}</Badge>
                        </div>
                        <p dir="auto">{item.title}</p>
                        <p className="text-muted-foreground">
                          {types}
                          {" · "}
                          <span dir="ltr">{stamp(item.createdAt)}</span>
                        </p>
                      </div>
                    </div>
                    <DesignDecision
                      creatorId={item.creatorId}
                      design={{ id: item.designId, status: "submitted" }}
                      notify={notify}
                      showOpen
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </DashboardCard>
    </section>
  );
}
