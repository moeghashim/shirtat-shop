import { Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import { useText } from "./copy";
import type { ActionNotice } from "./use-designer-action";
import { useDesignerAction } from "./use-designer-action";

export function DesignDecision({
  creatorId,
  design,
  notify,
  showOpen = false,
}: {
  creatorId: string;
  design: { id: string; reviewStatus?: string | null; status?: string | null };
  notify: (notice: ActionNotice) => void;
  showOpen?: boolean;
}) {
  const t = useText();
  const { pending, submit } = useDesignerAction(notify);
  const review = designReviewStatus(design);
  return (
    <div className="grid gap-3">
      {showOpen ? (
        <Link
          className="text-sm font-medium underline"
          params={{ creatorId, designId: design.id }}
          to="/dashboard/designs/$creatorId/$designId"
        >
          {t("openDesign")}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end gap-3">
        {review !== "approved" ? (
          <form onSubmit={submit("design", { designId: design.id, id: creatorId, op: "approve" })}>
            <Button disabled={pending} type="submit">
              {pending ? t("saving") : t("approve")}
            </Button>
          </form>
        ) : null}
        {review !== "declined" ? (
          <form
            className="grid min-w-64 flex-1 gap-2"
            onSubmit={submit("design", { designId: design.id, id: creatorId, op: "decline" })}
          >
            <label className="grid gap-1 text-sm" htmlFor={`reason-${design.id}`}>
              {t("reasonLabel")}
              <Textarea id={`reason-${design.id}`} name="reason" placeholder={t("reasonPlaceholder")} />
            </label>
            <div>
              <Button disabled={pending} type="submit" variant="outline">
                {t("decline")}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </div>
  );
}
