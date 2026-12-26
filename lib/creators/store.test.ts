import assert from "node:assert/strict";
import { mock, test } from "node:test";

import type { CreatorPayout, CreatorRecord } from "./types";

interface ListedBlob {
  pathname: string;
}

const blobs = new Map<string, unknown>();
const reads: string[] = [];
const lists: string[] = [];

function jsonResult(pathname: string) {
  reads.push(pathname);
  if (!blobs.has(pathname)) return null;
  return { stream: new Response(JSON.stringify(blobs.get(pathname))).body };
}

mock.module("@vercel/blob", {
  exports: {
    del: async () => undefined,
    get: async (pathname: string) => jsonResult(pathname),
    list: async ({ prefix }: { prefix?: string }) => {
      lists.push(prefix ?? "");
      const matched: ListedBlob[] = [...blobs.keys()]
        .filter((pathname) => pathname.startsWith(prefix ?? ""))
        .map((pathname) => ({ pathname }));
      return { blobs: matched, cursor: undefined, hasMore: false };
    },
    put: async () => ({ pathname: "", url: "" }),
  },
});

const { getCreator, listCreatorRecords, listCreators } = await import("./store");

function creator(partial: Partial<CreatorRecord> & Pick<CreatorRecord, "id">): CreatorRecord {
  return {
    agreedToTermsAt: "2026-01-01T00:00:00.000Z",
    bio: "",
    country: "JO",
    createdAt: "2026-01-01T00:00:00.000Z",
    email: `${partial.id}@example.com`,
    handle: partial.id,
    locale: "en",
    name: partial.id,
    payoutMethod: "paypal",
    portfolioLinks: [],
    reviewedAt: null,
    status: "approved",
    submissions: [],
    tierOverride: "auto",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...partial,
  };
}

function payout(id: string): CreatorPayout {
  return {
    amountUsd: 40,
    id,
    method: "paypal",
    paidAt: "2026-12-01",
    recordedAt: "2026-12-01T00:00:00.000Z",
    reference: "ref",
  };
}

function resetStore() {
  blobs.clear();
  reads.length = 0;
  lists.length = 0;
}

test("storefront directory reads creator files and skips payout files", async () => {
  resetStore();
  blobs.set("creators/nihad.json", creator({ createdAt: "2026-02-01T00:00:00.000Z", id: "nihad" }));
  blobs.set("creators/fadi.json", creator({ createdAt: "2026-03-01T00:00:00.000Z", id: "fadi" }));
  blobs.set("creator-payouts/nihad/pay-1.json", payout("pay-1"));

  const records = await listCreatorRecords();

  assert.deepEqual(
    records.map((record) => record.id),
    ["fadi", "nihad"],
  );
  assert.equal(
    records.some((record) => (record.payouts ?? []).length > 0),
    false,
  );
  assert.deepEqual(lists, ["creators/"]);
  assert.deepEqual(reads.toSorted(), ["creators/fadi.json", "creators/nihad.json"]);
  assert.equal(
    lists.some((prefix) => prefix.startsWith("creator-payouts/")),
    false,
  );
  assert.equal(
    reads.some((pathname) => pathname.startsWith("creator-payouts/")),
    false,
  );
});

test("admin creator lists still merge payout files on every read", async () => {
  resetStore();
  blobs.set("creators/nihad.json", creator({ id: "nihad" }));
  blobs.set("creator-payouts/nihad/pay-1.json", payout("pay-1"));

  const first = await listCreators();
  const second = await listCreators();

  assert.equal(first[0]?.payouts?.[0]?.id, "pay-1");
  assert.equal(second[0]?.payouts?.[0]?.id, "pay-1");
  assert.equal(lists.filter((prefix) => prefix === "creators/").length, 2);
  assert.equal(lists.filter((prefix) => prefix === "creator-payouts/nihad/").length, 2);
  assert.equal(
    reads.filter((pathname) => pathname === "creator-payouts/nihad/pay-1.json").length,
    2,
  );
});

test("getCreator stays live so a saved payout is visible on the next read", async () => {
  resetStore();
  blobs.set("creators/nihad.json", creator({ id: "nihad" }));

  const before = await getCreator("nihad");
  blobs.set("creator-payouts/nihad/pay-2.json", payout("pay-2"));
  const after = await getCreator("nihad");

  assert.equal(before?.payouts, undefined);
  assert.equal(after?.payouts?.[0]?.id, "pay-2");
});
