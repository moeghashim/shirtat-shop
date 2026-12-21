import { SAMPLE_FUNNEL_SNAPSHOT } from "./sample.ts";
import { parseFunnelSnapshot } from "./schema.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("sample snapshot validates against the funnel schema", () => {
  const parsed = parseFunnelSnapshot(SAMPLE_FUNNEL_SNAPSHOT);
  assert.equal(parsed.ok, true);
  if (parsed.ok) assert.equal(parsed.data.asOf, "2026-12-21");
});

test("rejects a missing asOf and mismatched window.today", () => {
  const missing = parseFunnelSnapshot({ ...SAMPLE_FUNNEL_SNAPSHOT, asOf: undefined });
  assert.equal(missing.ok, false);

  const mismatch = parseFunnelSnapshot({
    ...SAMPLE_FUNNEL_SNAPSHOT,
    window: { ...SAMPLE_FUNNEL_SNAPSHOT.window, today: "2026-12-20" },
  });
  assert.equal(mismatch.ok, false);
  if (!mismatch.ok) assert.match(mismatch.error, /window\.today/);
});

test("rejects unknown keys in the payload", () => {
  const parsed = parseFunnelSnapshot({ ...SAMPLE_FUNNEL_SNAPSHOT, extra: true });
  assert.equal(parsed.ok, false);
});
