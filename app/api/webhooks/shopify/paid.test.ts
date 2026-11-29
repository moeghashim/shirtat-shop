import assert from "node:assert/strict";
import test from "node:test";

import { placeHeldPrintifyOrder, type ShopifyOrderPayload } from "@/lib/catalog/printify";

import { runPaidEffects, type PaidEffect, type PaidEffects } from "./paid";

const order = { id: 1001, name: "#1001" } as ShopifyOrderPayload;
const lines = [{ productId: "printify-product", quantity: 1, variantId: 11 }];

function memoryEffects(
  calls: Record<PaidEffect, number>,
  ga4Result: () => unknown = () => "sent",
): PaidEffects {
  const done = new Set<string>();
  return {
    claim: async (orderId, effect) => {
      const key = `${orderId}:${effect}`;
      if (done.has(key)) return "done";
      done.add(key);
      return "claimed";
    },
    custom: async () => {
      calls.custom += 1;
    },
    ga4: async () => {
      calls.ga4 += 1;
      return ga4Result();
    },
    meta: async () => {
      calls.meta += 1;
      return "sent";
    },
    pod: async () => {
      calls.pod += 1;
    },
    release: async (orderId, effect) => {
      done.delete(`${orderId}:${effect}`);
    },
  };
}

test("a paid-order retry does not repeat the Printify order, email, GA4, or Meta event", async () => {
  const calls = { custom: 0, ga4: 0, meta: 0, pod: 0 };
  const effects = memoryEffects(calls);
  await runPaidEffects(order, effects);
  await runPaidEffects(order, effects);
  assert.deepEqual(calls, { custom: 1, ga4: 1, meta: 1, pod: 1 });
});

test("a failed purchase event is released so the next delivery can send it once", async () => {
  const calls = { custom: 0, ga4: 0, meta: 0, pod: 0 };
  let attempts = 0;
  const effects = memoryEffects(calls, () => {
    attempts += 1;
    return attempts === 1 ? "failed" : "sent";
  });
  const first = await runPaidEffects(order, effects);
  const second = await runPaidEffects(order, effects);
  assert.equal(first.ga4, "failed");
  assert.equal(second.ga4, "done");
  assert.equal(calls.ga4, 2);
  assert.equal(calls.pod, 1);
});

test("a paid order reuses the held Printify order and does not create or produce another", async () => {
  let submits = 0;
  let productions = 0;
  const paid = { id: 42 } as ShopifyOrderPayload;
  const created = await placeHeldPrintifyOrder(paid, lines, {
    find: async () => null,
    submit: async () => {
      submits += 1;
      return "pf-held";
    },
  });
  const retried = await placeHeldPrintifyOrder(paid, lines, {
    find: async () => "pf-held",
    submit: async () => {
      submits += 1;
      productions += 1;
      return "pf-second";
    },
  });
  assert.equal(created, "pf-held");
  assert.equal(retried, "pf-held");
  assert.equal(submits, 1);
  assert.equal(productions, 0);
});
