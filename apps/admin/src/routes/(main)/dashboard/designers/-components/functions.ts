import { createServerFn } from "@tanstack/react-start";

import type { AdminActionResult, DesignerOp, DesignersView } from "../../../../../../../../lib/admin-api/types.ts";

const OPS: readonly DesignerOp[] = ["apply", "code", "create", "delete", "design", "payout", "resend", "update"];

export type DesignersLoad =
  | { data: DesignersView; error: null; sample: boolean }
  | { data: null; error: string; sample: false };

/** Owner-only read of designers. The storefront links a missing follower code while building this view. */
export const loadDesigners = createServerFn({ method: "GET" }).handler(async (): Promise<DesignersLoad> => {
  const { loadReviewInboxPreviewData } = await import("@/server/shirtat/review-inbox.server");
  const preview = await loadReviewInboxPreviewData();
  if (preview) return { data: preview, error: null, sample: true };
  const { storefrontJson } = await import("@/server/shirtat/storefront.server");
  try {
    return { data: await storefrontJson<DesignersView>({ path: "/designers" }), error: null, sample: false };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error.message : "The storefront could not be reached.",
      sample: false,
    };
  }
});

/** Owner-only designer change. The form carries `_op`; the rest is forwarded as submitted. */
export const runDesignersAction = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Expected form data.");
    const op = input.get("_op");
    if (typeof op !== "string" || !OPS.includes(op as DesignerOp)) throw new Error("Unknown action.");
    return input;
  })
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const op = data.get("_op") as DesignerOp;
    data.delete("_op");
    const { loadReviewInboxPreviewData } = await import("@/server/shirtat/review-inbox.server");
    if (await loadReviewInboxPreviewData()) {
      const { applyFixtureDesignerAction } = await import("@/server/shirtat/review-fixture");
      return applyFixtureDesignerAction(op, data);
    }
    const { storefrontJson } = await import("@/server/shirtat/storefront.server");
    try {
      const result = await storefrontJson<AdminActionResult>({
        form: data,
        method: "POST",
        path: `/designers?op=${op}`,
      });
      if (op === "payout" && result.ok && result.detail) {
        const { copyCreatorPayout } = await import("@/server/shirtat/payouts.server");
        const saved = result.payout;
        const copy = await copyCreatorPayout({
          amount: saved?.amount ?? String(data.get("amount") ?? ""),
          creatorId: String(data.get("id") ?? ""),
          id: result.detail,
          method: saved?.method ?? String(data.get("method") ?? ""),
          paidAt: saved?.paidAt ?? String(data.get("paidAt") ?? ""),
          recordedBy: null,
          reference: saved?.reference ?? String(data.get("reference") ?? ""),
        });
        if (copy === "missing-table") return { ...result, code: "paid-pending-migration" };
        if (copy === "method-constraint") return { ...result, code: "paid-method-migration" };
        if (copy === "failed") return { ...result, code: "paid-copy-failed" };
      }
      return result;
    } catch (error) {
      return {
        code: "failed",
        detail: error instanceof Error ? error.message : "The storefront could not be reached.",
        ok: false,
      };
    }
  });
