import type { DesignersView } from "../../../../../lib/admin-api/types.ts";
import {
  designerGlance,
  designInFilter,
  shiftDay,
} from "../../routes/(main)/dashboard/designers/-components/designer-stats.ts";
import assert from "node:assert/strict";
import test from "node:test";

const asOf = "2026-12-06T12:00:00.000Z";

function view(salesUnavailable: boolean): DesignersView {
  return {
    counts: { approved: 1, pending: 2, queuedEmails: 3, total: 4, waiting: 1 },
    creators: [
      {
        designs: [
          { createdAt: "2026-11-30T08:00:00.000Z", id: "new", status: "submitted", title: "New" },
          {
            createdAt: "2026-11-01T08:00:00.000Z",
            id: "live",
            shopifyProductId: "gid://shopify/Product/1",
            status: "published",
            title: "Live",
          },
          {
            createdAt: "2026-10-01T08:00:00.000Z",
            id: "no",
            reviewStatus: "declined",
            status: "rejected",
            title: "No",
          },
        ],
        payouts: [{ amountUsd: 25, id: "pay-1", method: "paypal", paidAt: "2026-11-15", reference: "" }],
        status: "approved",
      },
    ],
    ledgers: [
      {
        balanceUsd: 3.5,
        entries: [
          { amountUsd: 30, at: "2026-10-01", kind: "earning", units: 4 },
          { amountUsd: 6, at: "2026-10-20", kind: "earning", units: 2 },
          { amountUsd: -7.5, at: "2026-10-20", kind: "refund", units: 2 },
          { amountUsd: 12, at: "2026-11-20", kind: "earning", units: 1 },
          { amountUsd: -25, at: "2026-11-15", kind: "payment", units: 0 },
        ],
        payableUsd: 0,
        pendingUsd: 12,
      },
    ],
    performance: { salesUnavailable },
  } as unknown as DesignersView;
}

test("shiftDay crosses month boundaries in UTC", () => {
  assert.equal(shiftDay("2026-12-06", -7), "2026-11-29");
  assert.equal(shiftDay("2026-12-06", -30), "2026-11-06");
});

test("glance uses loaded records, and 30 days is inside the recorded orders", () => {
  const glance = designerGlance(view(false), asOf);
  assert.equal(glance.total, 4);
  assert.equal(glance.active, 1);
  assert.equal(glance.pendingApplications, 2);
  assert.equal(glance.emailsQueued, 3);
  assert.equal(glance.waiting, 1);
  assert.equal(glance.approved, 1);
  assert.equal(glance.declined, 1);
  assert.equal(glance.live, 1);
  assert.equal(glance.newDesigns, 1);
  assert.equal(glance.unitsRecorded, 5);
  assert.equal(glance.royaltiesRecordedUsd, 40.5);
  assert.equal(glance.units30, 1);
  assert.equal(glance.royalties30Usd, 12);
  assert.equal(glance.onHoldUsd, 12);
  assert.equal(glance.balanceUsd, 3.5);
  assert.equal(glance.payableUsd, 0);
  assert.equal(glance.paidUsd, 25);
});

test("a failed sales read does not pretend the money is zero", () => {
  const glance = designerGlance(view(true), asOf);
  assert.equal(glance.units30, null);
  assert.equal(glance.royaltiesRecordedUsd, null);
  assert.equal(glance.onHoldUsd, null);
  assert.equal(glance.balanceUsd, null);
  assert.equal(glance.payableUsd, null);
  assert.equal(glance.paidUsd, 25);
  assert.equal(glance.waiting, 1);
});

test("design filters match the same rules as the glance counts", () => {
  const designs = view(false).creators[0]?.designs;
  const recent = designs?.[0];
  const live = designs?.[1];
  const declined = designs?.[2];
  if (!recent || !live || !declined) throw new Error("fixture designs missing");
  assert.equal(designInFilter(recent, "recent", asOf), true);
  assert.equal(designInFilter(live, "recent", asOf), false);
  assert.equal(designInFilter(live, "approved", asOf), true);
  assert.equal(designInFilter(live, "live", asOf), true);
  assert.equal(designInFilter(declined, "declined", asOf), true);
  assert.equal(designInFilter(recent, "approved", asOf), false);
});
