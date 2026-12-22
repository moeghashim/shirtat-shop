import assert from "node:assert/strict";
import test from "node:test";

import { scaledLineAmount, soldUnitsForLine } from "./earnings";

test("currentQuantity drops units removed by an order edit", () => {
  const removed = soldUnitsForLine({ currentQuantity: 0, quantity: 1, refundedQty: 0 });
  assert.equal(removed.soldUnits, 0);
  assert.equal(removed.keptUnits, 0);
  assert.equal(scaledLineAmount(80, removed.soldUnits, 1), 0);
});

test("refunded units stay on the sold count so refunds can subtract them", () => {
  const refunded = soldUnitsForLine({ currentQuantity: 0, quantity: 2, refundedQty: 2 });
  assert.equal(refunded.soldUnits, 2);
  assert.equal(refunded.keptUnits, 0);
  assert.equal(scaledLineAmount(50, refunded.soldUnits, 2), 50);
});

test("a partial edit keeps remaining and refunded units, and scales merchandise", () => {
  const partial = soldUnitsForLine({ currentQuantity: 1, quantity: 3, refundedQty: 1 });
  assert.equal(partial.soldUnits, 2);
  assert.equal(partial.keptUnits, 1);
  assert.equal(scaledLineAmount(90, partial.soldUnits, 3), 60);
});

test("older payloads without currentQuantity keep the ordered quantity", () => {
  const legacy = soldUnitsForLine({ quantity: 4, refundedQty: 1 });
  assert.equal(legacy.soldUnits, 4);
  assert.equal(legacy.keptUnits, 3);
  assert.equal(scaledLineAmount(200, legacy.soldUnits, 4), 200);

  const missing = soldUnitsForLine({ currentQuantity: null, quantity: 2, refundedQty: 0 });
  assert.equal(missing.soldUnits, 2);
  assert.equal(missing.keptUnits, 2);
});
