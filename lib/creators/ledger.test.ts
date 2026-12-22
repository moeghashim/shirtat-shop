import assert from "node:assert/strict";
import test from "node:test";

import {
  buildDesignerLedger,
  earningsByDesign,
  parsePayoutInput,
  recordablePayoutUsd,
  settlePaidCommission,
  type LedgerSale,
} from "./ledger";
import type { CreatorPayout } from "./types";

const now = new Date("2026-12-06T12:00:00.000Z");

function sale(partial: Partial<LedgerSale> & Pick<LedgerSale, "id" | "orderedAt">): LedgerSale {
  return {
    grossUsd: 0,
    orderId: partial.id,
    productTitle: partial.productTitle ?? partial.id,
    refundUsd: 0,
    refundedUnits: 0,
    units: 1,
    ...partial,
  };
}

function payout(
  partial: Partial<CreatorPayout> & Pick<CreatorPayout, "id" | "paidAt">,
): CreatorPayout {
  return {
    amountUsd: 25,
    method: "paypal",
    recordedAt: `${partial.paidAt}T12:00:00.000Z`,
    reference: "",
    ...partial,
  };
}

test("hold, threshold, rollover, and a PayPal payment", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 25, id: "pay-1", paidAt: "2026-11-15", reference: "November" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 200,
        id: "mature",
        orderedAt: "2026-10-01T00:00:00.000Z",
        productTitle: "Tee",
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
        productTitle: "Hoodie",
      }),
    ],
    tier: "standard",
  });

  assert.equal(ledger.currency, "USD");
  assert.equal(ledger.holdDays, 30);
  assert.equal(ledger.minimumPayoutUsd, 25);
  assert.equal(ledger.payoutDayOfMonth, 15);
  assert.equal(ledger.earnedUsd, 42);
  assert.equal(ledger.pendingUsd, 12);
  assert.equal(ledger.matureUsd, 30);
  assert.equal(ledger.paidUsd, 25);
  assert.equal(ledger.balanceUsd, 5);
  assert.equal(ledger.rollsOver, true);
  assert.equal(ledger.payableUsd, 0);
  assert.equal(ledger.unpaidUsd, 17);
  const held = ledger.entries.find((entry) => entry.id === "held:earn");
  assert.equal(held?.held, true);
  assert.equal(held?.balanceUsd, null);
  const payment = ledger.entries.find((entry) => entry.id === "pay-1");
  assert.equal(payment?.kind, "payment");
  assert.equal(payment?.method, "paypal");
  assert.equal(payment?.reference, "November");
  assert.equal(payment?.balanceUsd, 5);
});

test("a balance under the minimum rolls over, and 25 is payable", () => {
  const under = buildDesignerLedger({
    now,
    payouts: [],
    rate: 0.15,
    sales: [sale({ grossUsd: 100, id: "small", orderedAt: "2026-10-01T00:00:00.000Z" })],
    tier: "standard",
  });
  assert.equal(under.matureUsd, 15);
  assert.equal(under.payableUsd, 0);
  assert.equal(under.rollsOver, true);

  const ready = buildDesignerLedger({
    now,
    payouts: [],
    rate: 0.2,
    sales: [sale({ grossUsd: 125, id: "top", orderedAt: "2026-10-02T00:00:00.000Z" })],
    tier: "top",
  });
  assert.equal(ready.matureUsd, 25);
  assert.equal(ready.payableUsd, 25);
  assert.equal(ready.rollsOver, false);
  assert.equal(ready.tier, "top");
});

test("refunds larger than sales leave a deficit that later earnings reduce", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 0, id: "skip", method: "wise", paidAt: "2026-10-01" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 40,
        id: "loss",
        orderedAt: "2026-10-01T00:00:00.000Z",
        productTitle: "Mug",
        refundUsd: 100,
        refundedUnits: 2,
        units: 1,
      }),
      sale({
        grossUsd: 200,
        id: "next",
        orderedAt: "2026-10-15T00:00:00.000Z",
        productTitle: "Tee",
      }),
    ],
    tier: "standard",
  });

  assert.equal(ledger.refundsUsd, 100);
  assert.equal(ledger.matureUsd, 21);
  assert.equal(ledger.paidUsd, 0);
  assert.equal(ledger.balanceUsd, 21);
  const refund = ledger.entries.find((entry) => entry.id === "loss:refund");
  assert.equal(refund?.amountUsd, -15);
  assert.equal(refund?.balanceUsd, -9);
  const next = ledger.entries.find((entry) => entry.id === "next:earn");
  assert.equal(next?.balanceUsd, 21);
  assert.equal(
    ledger.entries.some((entry) => entry.id === "skip"),
    false,
  );
});

test("a payment larger than mature commission carries a negative balance", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [
      payout({
        amountUsd: 40,
        id: "wise-1",
        method: "wise",
        paidAt: "2026-11-01",
        reference: "Wise 441",
      }),
    ],
    rate: 0.15,
    sales: [sale({ grossUsd: 100, id: "only", orderedAt: "2026-09-01T00:00:00.000Z" })],
    tier: "standard",
  });
  assert.equal(ledger.matureUsd, 15);
  assert.equal(ledger.balanceUsd, -25);
  assert.equal(ledger.payableUsd, 0);
  assert.equal(ledger.rollsOver, false);
  assert.equal(ledger.entries.at(-1)?.method, "wise");
  assert.equal(ledger.periods.find((period) => period.month === "2026-11")?.paidUsd, 40);
});

test("an order becomes payable on the day the hold ends", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [],
    rate: 0.15,
    sales: [sale({ grossUsd: 200, id: "edge", orderedAt: "2026-11-06T12:00:00.000Z" })],
    tier: "standard",
  });
  assert.equal(ledger.pendingUsd, 0);
  assert.equal(ledger.matureUsd, 30);
  assert.equal(ledger.entries[0]?.held, false);
  assert.equal(ledger.entries[0]?.balanceUsd, 30);
});

test("payout input accepts PayPal and Wise and refuses a future date", () => {
  const ok = parsePayoutInput({
    amount: "25.5",
    method: "wise",
    paidAt: "2026-12-06",
    reference: "  note  ",
    today: "2026-12-06",
  });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.payout.amountUsd, 25.5);
    assert.equal(ok.payout.method, "wise");
    assert.equal(ok.payout.reference, "note");
  }
  assert.deepEqual(
    parsePayoutInput({
      amount: "10",
      method: "cash",
      paidAt: "2026-12-01",
      reference: "",
      today: "2026-12-06",
    }),
    { code: "method", ok: false },
  );
  assert.deepEqual(
    parsePayoutInput({
      amount: "0",
      method: "paypal",
      paidAt: "2026-12-01",
      reference: "",
      today: "2026-12-06",
    }),
    { code: "amount", ok: false },
  );
  assert.deepEqual(
    parsePayoutInput({
      amount: "10",
      method: "paypal",
      paidAt: "2026-12-07",
      reference: "",
      today: "2026-12-06",
    }),
    { code: "date", ok: false },
  );
});

test("an early payout reduces the hold after mature commission is covered", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [
      payout({ amountUsd: 37.79, id: "early-1", paidAt: "2026-12-01", reference: "Advance" }),
    ],
    rate: 0.2,
    sales: [
      sale({
        grossUsd: 188.95,
        id: "held-top",
        orderedAt: "2026-11-20T00:00:00.000Z",
        productTitle: "Tee",
      }),
    ],
    tier: "top",
  });

  assert.equal(ledger.earnedUsd, 37.79);
  assert.equal(ledger.matureUsd, 0);
  assert.equal(ledger.paidUsd, 37.79);
  assert.equal(ledger.pendingUsd, 0);
  assert.equal(ledger.balanceUsd, 0);
  assert.equal(ledger.unpaidUsd, 0);
  assert.equal(ledger.payableUsd, 0);
  assert.equal(recordablePayoutUsd(ledger), 0);
  const payment = ledger.entries.find((entry) => entry.id === "early-1");
  assert.equal(payment?.balanceUsd, 0);
});

test("a partial early payout leaves the unpaid remainder on hold", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 25, id: "early-2", paidAt: "2026-12-02" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 200,
        id: "mature",
        orderedAt: "2026-10-01T00:00:00.000Z",
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
      }),
    ],
    tier: "standard",
  });

  assert.equal(ledger.matureUsd, 30);
  assert.equal(ledger.paidUsd, 25);
  assert.equal(ledger.balanceUsd, 5);
  assert.equal(ledger.pendingUsd, 12);
  assert.equal(ledger.unpaidUsd, 17);
  assert.equal(recordablePayoutUsd(ledger), 17);

  const advanced = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 35, id: "early-3", paidAt: "2026-12-02" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 200,
        id: "mature",
        orderedAt: "2026-10-01T00:00:00.000Z",
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
      }),
    ],
    tier: "standard",
  });
  assert.equal(advanced.balanceUsd, 0);
  assert.equal(advanced.pendingUsd, 7);
  assert.equal(advanced.unpaidUsd, 7);
  assert.equal(recordablePayoutUsd(advanced), 7);
});

test("refund deficits stay on the balance and are not taken from the hold", () => {
  const settled = settlePaidCommission({ matureUsd: -9, paidUsd: 0, pendingUsd: 12 });
  assert.equal(settled.balanceUsd, -9);
  assert.equal(settled.pendingUsd, 12);

  const paidHold = settlePaidCommission({ matureUsd: -5, paidUsd: 30, pendingUsd: 30 });
  assert.equal(paidHold.balanceUsd, -5);
  assert.equal(paidHold.pendingUsd, 0);

  const ledger = buildDesignerLedger({
    now,
    payouts: [],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 40,
        id: "loss",
        orderedAt: "2026-10-01T00:00:00.000Z",
        refundUsd: 100,
        refundedUnits: 2,
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
      }),
    ],
    tier: "standard",
  });
  assert.equal(ledger.matureUsd, -9);
  assert.equal(ledger.pendingUsd, 12);
  assert.equal(ledger.balanceUsd, -9);
  assert.equal(ledger.unpaidUsd, 3);
  assert.equal(recordablePayoutUsd(ledger), 3);

  const paid = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 3, id: "hold-after-refund", paidAt: "2026-12-02" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 40,
        id: "loss",
        orderedAt: "2026-10-01T00:00:00.000Z",
        refundUsd: 100,
        refundedUnits: 2,
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
      }),
    ],
    tier: "standard",
  });
  assert.equal(paid.matureUsd, -9);
  assert.equal(paid.paidUsd, 3);
  assert.equal(paid.balanceUsd, -9);
  assert.equal(paid.pendingUsd, 9);
  assert.equal(paid.unpaidUsd, 0);
  assert.equal(recordablePayoutUsd(paid), 0);
});

test("an overpayment beyond unpaid commission stays a deficit", () => {
  const ledger = buildDesignerLedger({
    now,
    payouts: [payout({ amountUsd: 50, id: "over-1", paidAt: "2026-12-01" })],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 100,
        id: "mature",
        orderedAt: "2026-10-01T00:00:00.000Z",
      }),
      sale({
        grossUsd: 80,
        id: "held",
        orderedAt: "2026-11-20T00:00:00.000Z",
      }),
    ],
    tier: "standard",
  });
  assert.equal(ledger.matureUsd, 15);
  assert.equal(ledger.pendingUsd, 0);
  assert.equal(ledger.balanceUsd, -23);
  assert.equal(ledger.unpaidUsd, -23);
  assert.equal(recordablePayoutUsd(ledger), 0);
});

test("payout input refuses an amount above unpaid commission", () => {
  assert.deepEqual(
    parsePayoutInput({
      amount: "37.80",
      dueUsd: 37.79,
      method: "paypal",
      paidAt: "2026-12-06",
      reference: "",
      today: "2026-12-06",
    }),
    { code: "over", ok: false },
  );
  const ok = parsePayoutInput({
    amount: "37.79",
    dueUsd: 37.79,
    method: "wise",
    paidAt: "2026-12-06",
    reference: "early",
    today: "2026-12-06",
  });
  assert.equal(ok.ok, true);
});

test("earnings split by the design that owns the product", () => {
  const report = earningsByDesign({
    designs: [
      { id: "live", shopifyProductId: "gid://shopify/Product/1", title: "Live" },
      { id: "waiting", title: "Waiting" },
    ],
    rate: 0.15,
    sales: [
      sale({
        grossUsd: 200,
        id: "tee",
        orderedAt: "2026-10-01T00:00:00.000Z",
        productId: "gid://shopify/Product/1",
        units: 4,
      }),
      sale({
        grossUsd: 80,
        id: "hoodie",
        orderedAt: "2026-11-20T00:00:00.000Z",
        productId: "gid://shopify/Product/3",
        units: 1,
      }),
    ],
  });
  assert.equal(report.rows[0]?.commissionUsd, 30);
  assert.equal(report.rows[0]?.units, 4);
  assert.equal(report.rows[1]?.unlisted, true);
  assert.equal(report.rows[1]?.commissionUsd, 0);
  assert.equal(report.untiedCommissionUsd, 12);
  assert.equal(report.untiedUnits, 1);
});
