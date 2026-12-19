import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { z } from "zod";

import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";

import type { AdminActionResult, DesignSuggestionsView } from "../../../../../../../../lib/admin-api/types.ts";

export type Loaded<T> = { data: T; error: null; sample: boolean } | { data: null; error: string; sample: false };

const OPS = ["attach", "create", "note", "status"] as const;
type SuggestionOp = (typeof OPS)[number];

const listSchema = z.strictObject({
  approvalStatus: z.string().max(20).optional(),
  category: z.string().max(40).optional(),
  designStatus: z.string().max(20).optional(),
  dialect: z.string().max(40).optional(),
  status: z.string().max(20).optional(),
});

function failure(error: unknown): Loaded<DesignSuggestionsView> {
  return {
    data: null,
    error: error instanceof Error ? error.message : "The storefront could not be reached.",
    sample: false,
  };
}

/** Design suggestions are owner-only; designers are sent to their own page. */
export async function requireOwnerRoute() {
  const auth = await getAuthState();
  if (auth.mode === "auth" && auth.user && !isOwner(auth.user)) {
    throw redirect({ to: "/dashboard/designers", replace: true });
  }
}

export const loadDesignSuggestions = createServerFn({ method: "GET" })
  .validator((input: unknown) => listSchema.parse(input ?? {}))
  .handler(async ({ data }): Promise<Loaded<DesignSuggestionsView>> => {
    const { loadReviewInboxPreviewData } = await import("@/server/shirtat/review-inbox.server");
    if (await loadReviewInboxPreviewData()) {
      const { sampleDesignSuggestionsView } = await import("@/server/shirtat/design-suggestions-fixture");
      return { data: sampleDesignSuggestionsView(data), error: null, sample: true };
    }
    const { storefrontJson } = await import("@/server/shirtat/storefront.server");
    const params = new URLSearchParams();
    const approval = data.approvalStatus ?? data.status;
    if (approval) params.set("approvalStatus", approval);
    if (data.designStatus) params.set("designStatus", data.designStatus);
    if (data.category) params.set("category", data.category);
    if (data.dialect) params.set("dialect", data.dialect);
    const query = params.size ? `?${params.toString()}` : "";
    try {
      return {
        data: await storefrontJson<DesignSuggestionsView>({ path: `/design-suggestions${query}` }),
        error: null,
        sample: false,
      };
    } catch (error) {
      return failure(error);
    }
  });

export const runDesignSuggestionAction = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error("Expected form data.");
    const op = input.get("_op");
    if (typeof op !== "string" || !(OPS as readonly string[]).includes(op)) throw new Error("Unknown action.");
    return input;
  })
  .handler(async ({ data }): Promise<AdminActionResult> => {
    const op = data.get("_op") as SuggestionOp;
    data.delete("_op");
    const { loadReviewInboxPreviewData } = await import("@/server/shirtat/review-inbox.server");
    if (await loadReviewInboxPreviewData()) {
      const { requireOwnerActor } = await import("@/server/shirtat/storefront.server");
      await requireOwnerActor();
      const { applySampleSuggestionAction } = await import("@/server/shirtat/design-suggestions-fixture");
      return applySampleSuggestionAction(op, data);
    }
    const { storefrontJson } = await import("@/server/shirtat/storefront.server");
    try {
      return await storefrontJson<AdminActionResult>({
        form: data,
        method: "POST",
        path: `/design-suggestions?op=${op}`,
      });
    } catch (error) {
      return { code: "failed", detail: error instanceof Error ? error.message : undefined, ok: false };
    }
  });
