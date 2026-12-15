import assert from "node:assert/strict";
import test from "node:test";

import { buildDesignerLedger, type LedgerSale } from "./ledger";
import { mergeObservedSales, mergePayouts } from "./ledger-history";
import type { CreatorPayout } from "./types";

const now = new Date("2026-12-06T12:00:00.000Z");

function sale(partial: Partial<LedgerSale> & Pick<LedgerSale, "id" | "orderedAt">): LedgerSale {
  return {
    grossUsd: 200,
    orderId: partial.orderId ?? partial.id,
    productTitle: "Tee",
    refundUsd: 0,
    refundedUnits: 0,
    units: 4,
    ...partial,
  };
}

function payout(amountUsd: number): CreatorPayout {
  return {
    amountUsd,
    id: "pay-old",
    method: "paypal",
    paidAt: "2026-09-15",
    recordedAt: "2026-09-15T12:00:00.000Z",
    reference: "September",
  };
}

test("an order that aged out of the Shopify window does not turn a settled payout into a deficit", () => {
  const aged = sale({ id: "order-old:line-1", orderedAt: "2026-08-01T12:00:00.000Z" });
  const current: LedgerSale[] = [];
  const sales = mergeObservedSales([aged], current);
  const paid = payout(30);
  const ledger = buildDesignerLedger({
    now,
    payouts: [paid],
    rate: 0.15,
    sales,
    tier: "standard",
  });
  const forgotten = buildDesignerLedger({
    now,
    payouts: [paid],
    rate: 0.15,
    sales: current,
    tier: "standard",
  });

  assert.equal(ledger.earnedUsd, 30);
  assert.equal(ledger.balanceUsd, 0);
  assert.equal(forgotten.balanceUsd, -30);
});

test("a live order updates the recorded copy, and a dropped payout on a stale record is kept", () => {
  const recorded = sale({
    id: "order-1:line-1",
    orderedAt: "2026-11-01T12:00:00.000Z",
    refundUsd: 0,
  });
  const refunded = sale({
    id: "order-1:line-1",
    orderedAt: "2026-11-01T12:00:00.000Z",
    refundUsd: 50,
    refundedUnits: 1,
  });
  const merged = mergeObservedSales([recorded], [refunded]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0]?.refundUsd, 50);

  const staleRecord: CreatorPayout[] = [];
  const file = payout(30);
  const payouts = mergePayouts(staleRecord, [file]);
  assert.deepEqual(
    payouts.map((item) => item.id),
    ["pay-old"],
  );
});
