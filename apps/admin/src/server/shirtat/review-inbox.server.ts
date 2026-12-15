import type { DesignersView } from "../../../../../lib/admin-api/types.ts";
import type { RuntimeEnvironment } from "../assistant/config.server.ts";

export function reviewFixtureEnabled(env: RuntimeEnvironment): boolean {
  const flag = (env as RuntimeEnvironment & { REVIEW_INBOX_FIXTURE?: string }).REVIEW_INBOX_FIXTURE;
  return flag === "1" && !env.VERCEL_ENV;
}

/** Local sample inbox. Ignored on Vercel, including preview deployments. */
export async function loadReviewInboxPreviewData(): Promise<DesignersView | null> {
  const { runtimeEnvironment } = await import("@/server/runtime.server");
  if (!reviewFixtureEnabled(runtimeEnvironment())) return null;
  const { reviewInboxFixture } = await import("./review-fixture");
  return reviewInboxFixture();
}

/** Owner-only count for the Designers nav. Null when the storefront cannot be read. */
export async function loadReviewCountData(): Promise<number | null> {
  const { runtimeEnvironment } = await import("@/server/runtime.server");
  const env = runtimeEnvironment();
  if (reviewFixtureEnabled(env)) {
    const { reviewInboxFixture } = await import("./review-fixture");
    return reviewInboxFixture().waiting.length;
  }
  const { storefrontJson } = await import("@/server/shirtat/storefront.server");
  try {
    const body = await storefrontJson<{ count: number }>({ path: "/designers/inbox" });
    return Number.isInteger(body.count) && body.count >= 0 ? body.count : null;
  } catch {
    return null;
  }
}
