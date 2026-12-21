import { ADMIN_API_SECRET_ENV, usableSecret } from "../../../../../../lib/admin-api/signature.ts";
import { runtimeEnvironment } from "../../runtime.server.ts";
import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Machine ingestion for daily funnel snapshots.
 * Accepts Authorization: Bearer <SHIRTAT_ADMIN_API_SECRET>.
 * Distinct from the HMAC owner→storefront signing path; a cron is not an owner actor.
 */
export type IngestAuthResult = { ok: true } | { ok: false; reason: string };

export function authorizeFunnelIngest(request: Request): IngestAuthResult {
  const configured = (runtimeEnvironment() as unknown as Record<string, string | undefined>)[ADMIN_API_SECRET_ENV];
  if (!usableSecret(configured)) return { ok: false, reason: "not_configured" };
  const secret: string = configured;
  const header = request.headers.get("authorization")?.trim() ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) return { ok: false, reason: "missing_bearer" };
  const token = match[1]?.trim() ?? "";
  if (!token) return { ok: false, reason: "empty_bearer" };
  const left = createHash("sha256").update(token).digest();
  const right = createHash("sha256").update(secret).digest();
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return { ok: false, reason: "mismatch" };
  }
  return { ok: true };
}

export function funnelIngestUnauthorized(): Response {
  return new Response(JSON.stringify({ code: "unauthorized", ok: false }), {
    headers: {
      "cache-control": "private, no-store",
      "content-type": "application/json; charset=utf-8",
      "x-content-type-options": "nosniff",
    },
    status: 401,
  });
}
