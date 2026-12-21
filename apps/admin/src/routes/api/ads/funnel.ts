import { createFileRoute } from "@tanstack/react-router";

const PRIVATE = {
  "cache-control": "private, no-store",
  "content-type": "application/json; charset=utf-8",
  "x-content-type-options": "nosniff",
} as const;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { headers: PRIVATE, status });
}

/**
 * Daily funnel snapshot ingest for the morning refresh routine.
 * Auth: Authorization: Bearer <SHIRTAT_ADMIN_API_SECRET>
 * Body: FunnelSnapshot JSON (see server/ads/funnel/schema.ts)
 */
export const Route = createFileRoute("/api/ads/funnel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authorizeFunnelIngest, funnelIngestUnauthorized } = await import("@/server/ads/funnel/ingest-auth");
        const auth = authorizeFunnelIngest(request);
        if (!auth.ok) return funnelIngestUnauthorized();

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return json({ code: "invalid_json", ok: false }, 400);
        }

        const { upsertFunnelSnapshot } = await import("@/server/ads/funnel/store.server");
        const result = await upsertFunnelSnapshot(body);
        if (!result.ok) return json({ code: "invalid", error: result.error, ok: false }, result.status);
        return json(
          {
            asOf: result.snapshot.asOf,
            ok: true,
            updatedAt: result.snapshot.updatedAt,
          },
          200,
        );
      },
    },
  },
});
