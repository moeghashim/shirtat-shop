import { connection } from "next/server";

import { readAdsPerformance } from "@/lib/admin-api/ads";
import { authorizeAdminRequest, json, notFound } from "@/lib/admin-api/request";
import type { AdsRange } from "@/lib/ads/types";

function rangeOf(value: string | null): AdsRange {
  if (value === "28" || value === "90") return value;
  return "7";
}

/** Owner-only ads performance. Read-only: no campaign, budget, or bid changes. */
export async function GET(request: Request): Promise<Response> {
  await connection();
  if (!(await authorizeAdminRequest(request))) return notFound();
  const range = rangeOf(new URL(request.url).searchParams.get("range"));
  try {
    return json(await readAdsPerformance(range));
  } catch (error) {
    const detail = error instanceof Error ? error.message.slice(0, 200) : "unavailable";
    return json({ detail, ok: false }, 500);
  }
}
