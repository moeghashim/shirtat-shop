import { loadOutreachQueue } from "./outreach.server.ts";
import { filterOutreachQueue, outreachBatchNumbers, outreachSummary, shirtatPath } from "./outreach.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("outreach loader parses all 506 prospects with 5 sent and 501 queued", () => {
  const prospects = loadOutreachQueue();
  const summary = outreachSummary(prospects);
  assert.equal(prospects.length, 506);
  assert.equal(summary.total, 506);
  assert.equal(summary.sent, 5);
  assert.equal(summary.queued, 501);
  assert.equal(summary.batchesRemaining, 101);
  assert.equal(
    prospects.filter((prospect) => prospect.status === "sent").every((prospect) => prospect.batchNumber === 0),
    true,
  );
  assert.equal(
    prospects.filter((prospect) => prospect.status === "queued").every((prospect) => prospect.batchNumber >= 1),
    true,
  );
  assert.deepEqual(outreachBatchNumbers(prospects).slice(0, 3), [0, 1, 2]);
  assert.equal(outreachBatchNumbers(prospects).at(-1), 101);
});

test("outreach filters match site, status, category and batch", () => {
  const prospects = loadOutreachQueue();
  const sent = filterOutreachQueue(prospects, { status: "sent" });
  assert.equal(sent.length, 5);
  const batch0 = filterOutreachQueue(prospects, { batch: 0 });
  assert.equal(batch0.length, 5);
  assert.equal(
    batch0.every((prospect) => prospect.status === "sent"),
    true,
  );
  const hyphen = filterOutreachQueue(prospects, { query: "hyphenonline.com" });
  assert.equal(hyphen.length >= 1, true);
  assert.equal(
    hyphen.some((prospect) => prospect.domain === "hyphenonline.com"),
    true,
  );
  const category = prospects[0]?.category;
  assert.ok(category);
  const byCategory = filterOutreachQueue(prospects, { category });
  assert.equal(
    byCategory.every((prospect) => prospect.category === category),
    true,
  );
});

test("shirtatPath shortens storefront URLs", () => {
  assert.equal(shirtatPath("https://shirtat.co/ramadan-eid-gifts"), "/ramadan-eid-gifts");
  assert.equal(shirtatPath("https://www.shirtat.co/collections/hoodies"), "/collections/hoodies");
  assert.equal(shirtatPath("https://example.com/x"), "https://example.com/x");
});
