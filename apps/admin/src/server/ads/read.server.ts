import type { AdsDashboard, AdsPayload, AdsRange } from "../../../../../lib/ads/types.ts";

export type { AdsDashboard, AdsRange, ChannelRow, Money, OrderRow, SourceId } from "../../../../../lib/ads/types.ts";

import { runtimeEnvironment } from "../runtime.server.ts";
import { sampleDashboard, unavailableDashboard } from "./fallback.ts";

export async function readAdsDashboard(range: AdsRange): Promise<AdsDashboard> {
  const { StorefrontUnavailableError, requireOwnerActor, storefrontJson } = await import(
    "../shirtat/storefront.server.ts"
  );
  await requireOwnerActor();
  const now = new Date();
  try {
    const result = await storefrontJson<AdsPayload>({ path: `/ads?range=${range}` });
    if (result.ok) return result.dashboard;
    return disconnected(range, now, result.detail);
  } catch (error) {
    if (error instanceof StorefrontUnavailableError) return disconnected(range, now, error.message);
    throw error;
  }
}

function disconnected(range: AdsRange, now: Date, detail: string) {
  const env = runtimeEnvironment() as unknown as Record<string, string | undefined>;
  if (env.VERCEL) return unavailableDashboard(range, now, detail);
  return sampleDashboard(range, now);
}
