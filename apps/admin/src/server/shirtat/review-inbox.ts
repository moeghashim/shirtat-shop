import { createServerFn } from "@tanstack/react-start";

import type { DesignersView } from "../../../../../lib/admin-api/types.ts";

/** Local sample inbox. Ignored on Vercel, including preview deployments. */
export const loadReviewInboxPreview = createServerFn({ method: "GET" }).handler(
  async (): Promise<DesignersView | null> => {
    const { loadReviewInboxPreviewData } = await import("./review-inbox.server");
    return loadReviewInboxPreviewData();
  },
);

/** Owner-only count for the Designers nav. Null when the storefront cannot be read. */
export const loadReviewCount = createServerFn({ method: "GET" }).handler(async (): Promise<number | null> => {
  const { loadReviewCountData } = await import("./review-inbox.server");
  return loadReviewCountData();
});
