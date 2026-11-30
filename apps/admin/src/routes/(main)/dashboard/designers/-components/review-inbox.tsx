import { DashboardCard, SectionHeader } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { CardContent } from "@/components/ui/card";
import { reviewCountLabel } from "@/navigation/review-count";

import type { WaitingReviewItem } from "../../../../../../../../lib/admin-api/types.ts";
import { fileUrl, stamp } from "./use-designer-action";

function thumbSrc(filePath: string | null): string | null {
  if (!filePath) return null;
  if (filePath.startsWith("/") || filePath.startsWith("data:")) return filePath;
  return fileUrl(filePath);
}

export function ReviewInbox({
  items,
  onOpen,
  sample = false,
}: {
  items: readonly WaitingReviewItem[];
  onOpen?: (item: WaitingReviewItem) => void;
  sample?: boolean;
}) {
  let description = "Submitted designs that are not on a product yet.";
  if (sample) description = "Sample designs on this machine. The storefront is not being read.";
  else if (items.length) description = `${reviewCountLabel(items.length)}. Newest first.`;
  return (
    <section aria-labelledby="waiting-for-review-heading" className="grid scroll-mt-24 gap-3" id="waiting-for-review">
      <DashboardCard>
        <SectionHeader
          actions={items.length ? <Badge>{items.length}</Badge> : null}
          description={description}
          id="waiting-for-review-heading"
          title="Waiting for review"
        />
        <CardContent>
          {items.length === 0 ? (
            <p className="text-muted-foreground text-sm">No designs are waiting for review.</p>
          ) : (
            <ul className="grid">
              {items.map((item) => {
                const src = thumbSrc(item.filePath);
                const href = item.designerHandle ? `#apply-${item.designId}` : `#design-${item.designId}`;
                const types = item.typeLabels.length ? item.typeLabels.join(", ") : "No product type suggested";
                return (
                  <li className="flex items-start gap-3 border-b py-3 last:border-b-0" key={item.designId}>
                    {src ? (
                      <img
                        alt=""
                        className="bg-muted size-16 shrink-0 rounded-md object-cover"
                        height={64}
                        src={src}
                        width={64}
                      />
                    ) : (
                      <span aria-hidden className="bg-muted size-16 shrink-0 rounded-md" />
                    )}
                    <div className="grid min-w-0 flex-1 gap-1 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium" dir="auto">
                          {item.title}
                        </span>
                        <span className="text-muted-foreground text-xs">{stamp(item.createdAt)}</span>
                      </div>
                      <p className="text-muted-foreground">
                        {item.designerName}
                        {item.designerHandle ? ` (@${item.designerHandle})` : ""}
                        {" · "}
                        {types}
                      </p>
                      <a
                        className="w-fit underline"
                        href={href}
                        onClick={(event) => {
                          if (!onOpen) return;
                          event.preventDefault();
                          onOpen(item);
                        }}
                      >
                        Apply design to products
                      </a>
                    </div>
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
