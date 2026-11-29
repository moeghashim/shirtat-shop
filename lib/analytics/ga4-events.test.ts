import assert from "node:assert/strict";
import test from "node:test";

import { GA_MEASUREMENT_ID } from "@/lib/analytics";

import {
  confirmedAddDelta,
  ga4EcommerceParams,
  ga4Event,
  ga4EventThen,
  ga4ParamsForCart,
  variantQuantity,
  type Ga4TrackedCart,
} from "./ga4-events";

test("ecommerce params prefer the sku and name the brand", () => {
  assert.deepEqual(
    ga4EcommerceParams({
      currency: "usd",
      items: [
        {
          id: "gid://shopify/ProductVariant/42",
          name: " Tafakkar Tee ",
          price: "33.99",
          quantity: 2,
          sku: "TAF-M",
          variant: "Black / M",
        },
      ],
    }),
    {
      currency: "USD",
      items: [
        {
          item_brand: "Shirtat",
          item_id: "TAF-M",
          item_name: "Tafakkar Tee",
          item_variant: "Black / M",
          price: 33.99,
          quantity: 2,
        },
      ],
      value: 67.98,
    },
  );
});

test("a variant id is the item id when the sku is missing", () => {
  const params = ga4EcommerceParams({
    currency: "SAR",
    items: [
      {
        id: "gid://shopify/ProductVariant/9",
        name: "Ana Ibn Jala",
        price: 51.99,
        quantity: 1,
        variant: "Default Title",
      },
    ],
    value: "51.99",
  });
  assert.equal(params?.items[0]?.item_id, "gid://shopify/ProductVariant/9");
  assert.equal(params?.items[0]?.item_brand, "Shirtat");
  assert.equal("item_variant" in (params?.items[0] ?? {}), false);
  assert.equal(params?.value, 51.99);
  assert.equal(params?.currency, "SAR");
});

test("cart params use the cart currency, total, and line sku", () => {
  assert.deepEqual(
    ga4ParamsForCart({
      cost: { totalAmount: { amount: "40.00", currencyCode: "USD" } },
      lines: {
        nodes: [
          {
            cost: { amountPerQuantity: { amount: "20.00" } },
            merchandise: {
              id: "gid://shopify/ProductVariant/7",
              product: { title: "Rise Up" },
              sku: "RISE-L",
              title: "White / L",
            },
            quantity: 2,
          },
          {
            cost: { amountPerQuantity: { amount: "10.00" } },
            merchandise: { id: "", product: { title: "" }, title: "Skip" },
            quantity: 1,
          },
        ],
      },
    }),
    {
      currency: "USD",
      items: [
        {
          item_brand: "Shirtat",
          item_id: "RISE-L",
          item_name: "Rise Up",
          item_variant: "White / L",
          price: 20,
          quantity: 2,
        },
      ],
      value: 40,
    },
  );
  assert.equal(
    ga4ParamsForCart({ cost: { totalAmount: { amount: "0", currencyCode: "" } } }),
    null,
  );
  assert.equal(ga4EcommerceParams({ currency: "US", items: [], value: "10" }), null);
});

test("ga4Event sends only to the measurement id and does nothing without gtag", async () => {
  const host = globalThis as { window?: { gtag?: (...args: unknown[]) => void } };
  const previous = host.window;
  const calls: unknown[][] = [];
  try {
    host.window = undefined;
    assert.equal(
      ga4Event("view_item", {
        currency: "USD",
        items: [],
        value: 1,
      }),
      false,
    );
    host.window = { gtag: undefined };
    assert.equal(ga4Event("add_to_cart", { currency: "USD", items: [], value: 1 }), false);
    host.window = {
      gtag: (...args: unknown[]) => {
        calls.push(args);
      },
    };
    assert.equal(
      ga4Event("begin_checkout", {
        currency: "USD",
        items: [
          {
            item_brand: "Shirtat",
            item_id: "TAF-M",
            item_name: "Tafakkar Tee",
            price: 33.99,
            quantity: 1,
          },
        ],
        value: 33.99,
      }),
      true,
    );
    assert.equal(calls.length, 1);
    assert.equal(calls[0]?.[0], "event");
    assert.equal(calls[0]?.[1], "begin_checkout");
    const payload = calls[0]?.[2] as { send_to?: string };
    assert.equal(payload.send_to, GA_MEASUREMENT_ID);
    assert.equal(JSON.stringify(payload).includes("AW-"), false);
    assert.equal(payload.send_to, "G-6DT5S4QRGT");
    let finished = false;
    host.window = {
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      gtag: (...args: unknown[]) => {
        calls.push(args);
        const sent = args[2] as { event_callback?: () => void };
        sent.event_callback?.();
      },
      setTimeout: globalThis.setTimeout.bind(globalThis),
    } as { gtag?: (...args: unknown[]) => void };
    await ga4EventThen("begin_checkout", {
      currency: "USD",
      items: [],
      value: 21.99,
    });
    finished = true;
    const checkout = calls[1]?.[2] as {
      event_callback?: () => void;
      event_timeout?: number;
      send_to?: string;
      transport_type?: string;
    };
    assert.equal(finished, true);
    assert.equal(checkout.send_to, GA_MEASUREMENT_ID);
    assert.equal(checkout.transport_type, "beacon");
    assert.equal(checkout.event_timeout, 1200);
    assert.equal(typeof checkout.event_callback, "function");
    assert.equal(JSON.stringify({ ...checkout, event_callback: "fn" }).includes("AW-"), false);
  } finally {
    host.window = previous;
  }
});

test("an add counts only after the cart line is confirmed", () => {
  const cart = (lines: Ga4TrackedCart["data"]["lines"]["nodes"], pending = 0): Ga4TrackedCart => ({
    data: { lines: { nodes: lines } },
    pending: { lines: { size: pending } },
  });
  const line = {
    id: "gid://shopify/CartLine/1",
    merchandise: { id: "gid://shopify/ProductVariant/7", sku: "RISE-L" },
    quantity: 1,
  };
  assert.equal(variantQuantity(cart([line]), "gid://shopify/ProductVariant/7"), 1);
  assert.equal(variantQuantity(cart([{ ...line, id: "optimistic:1" }]), line.merchandise.id), 0);
  assert.equal(confirmedAddDelta(cart([line], 1), line.merchandise.id, 0), null);
  assert.equal(
    confirmedAddDelta(cart([{ ...line, id: "optimistic:1", quantity: 2 }]), line.merchandise.id, 1),
    null,
  );
  assert.equal(confirmedAddDelta(cart([{ ...line, quantity: 3 }]), line.merchandise.id, 1), 2);
  assert.equal(confirmedAddDelta(cart([line]), line.merchandise.id, 1), 0);
  assert.equal(confirmedAddDelta(cart([line]), "gid://shopify/ProductVariant/other", 0), 0);
});
