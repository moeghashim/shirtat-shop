import { timingSafeEqual } from "node:crypto";

import { connection } from "next/server";

import { flushDueDesignAlerts } from "@/lib/creators/review-alerts-store";

/**
 * Vercel Cron sends Authorization: Bearer CRON_SECRET.
 * Each elapsed per-designer window becomes one ops email.
 */
function authorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || !given) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request): Promise<Response> {
  await connection();
  if (!authorized(request)) return new Response("Unauthorized", { status: 401 });
  try {
    const result = await flushDueDesignAlerts();
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch {
    console.info("[design-alerts] flush failed");
    return Response.json(
      { failed: 1, sent: 0 },
      { headers: { "cache-control": "no-store" }, status: 500 },
    );
  }
}
