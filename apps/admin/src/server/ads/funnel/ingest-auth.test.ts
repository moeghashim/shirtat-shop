import { authorizeFunnelIngest } from "./ingest-auth.ts";
import assert from "node:assert/strict";
import test from "node:test";

const SECRET = "x".repeat(48);

test("authorizeFunnelIngest accepts a matching bearer secret", () => {
  const previous = process.env.SHIRTAT_ADMIN_API_SECRET;
  process.env.SHIRTAT_ADMIN_API_SECRET = SECRET;
  try {
    const ok = authorizeFunnelIngest(
      new Request("https://admin.shirtat.co/api/ads/funnel", {
        headers: { authorization: `Bearer ${SECRET}` },
        method: "POST",
      }),
    );
    assert.deepEqual(ok, { ok: true });

    const bad = authorizeFunnelIngest(
      new Request("https://admin.shirtat.co/api/ads/funnel", {
        headers: { authorization: "Bearer wrong-secret-wrong-secret-wrong-secret-xx" },
        method: "POST",
      }),
    );
    assert.equal(bad.ok, false);

    const missing = authorizeFunnelIngest(new Request("https://admin.shirtat.co/api/ads/funnel", { method: "POST" }));
    assert.equal(missing.ok, false);
  } finally {
    if (previous === undefined) delete process.env.SHIRTAT_ADMIN_API_SECRET;
    else process.env.SHIRTAT_ADMIN_API_SECRET = previous;
  }
});
