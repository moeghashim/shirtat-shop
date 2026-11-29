import assert from "node:assert/strict";
import test from "node:test";

import { GA_MEASUREMENT_ID } from "@/lib/analytics";

import {
  confirmedAddDelta,
  ga4EcommerceParams,
  ga4Event,
  ga4ParamsForCart,
  variantQuantity,
  type Ga4TrackedCart,
} from "./ga4-events";

test("ecommerce params use the Shopify item id and keep the sku", () => {
  assert.deepEqual(
    ga4EcommerceParams({
      currency: "usd",
      items: [
        {
          id: "gid://shopify/ProductVariant/49263074410718",
          name: " Tafakkar – Reflect (تفكّر) T-shirt ",
          price: "21.99",
          productId: "gid://shopify/Product/9389786923230",
          quantity: 1,
          sku: "PFY-6ad9376492ab87333500c4d2-18540",
          variant: "S / White",
        },
      ],
    }),
    {
      currency: "USD",
      items: [
        {
          item_brand: "Shirtat",
          item_id: "shopify_ZZ_9389786923230_49263074410718",
          item_name: "Tafakkar – Reflect (تفكّر) T-shirt",
          item_variant: "S / White",
          price: 21.99,
          quantity: 1,
          sku: "PFY-6ad9376492ab87333500c4d2-18540",
        },
      ],
      value: 21.99,
    },
  );
});

test("an item needs both Shopify ids and drops a default variant title", () => {
  const params = ga4EcommerceParams({
    currency: "SAR",
    items: [
      {
        id: 49263074410718,
        name: "Ana Ibn Jala",
        price: 51.99,
        productId: 9389786923230,
        quantity: 1,
        variant: "Default Title",
      },
    ],
    value: "51.99",
  });
  assert.equal(params?.items[0]?.item_id, "shopify_ZZ_9389786923230_49263074410718");
  assert.equal(params?.items[0]?.item_brand, "Shirtat");
  assert.equal("item_variant" in (params?.items[0] ?? {}), false);
  assert.equal("sku" in (params?.items[0] ?? {}), false);
  assert.equal(params?.value, 51.99);
  assert.equal(params?.currency, "SAR");
  assert.equal(
    ga4EcommerceParams({
      currency: "USD",
      items: [
        {
          id: "gid://shopify/ProductVariant/9",
          name: "Ana Ibn Jala",
          price: 51.99,
          quantity: 1,
          sku: "ANA-1",
        },
      ],
    }),
    null,
  );
  assert.equal(
    ga4EcommerceParams({
      currency: "USD",
      items: [
        {
          id: "gid://shopify/Product/9",
          name: "Swapped",
          price: 1,
          productId: "gid://shopify/ProductVariant/9",
          quantity: 1,
        },
      ],
    }),
    null,
  );
});

test("cart params use the cart currency, total, and Shopify item id", () => {
  assert.deepEqual(
    ga4ParamsForCart({
      cost: { totalAmount: { amount: "40.00", currencyCode: "USD" } },
      lines: {
        nodes: [
          {
            cost: { amountPerQuantity: { amount: "20.00" } },
            merchandise: {
              id: "gid://shopify/ProductVariant/7",
              product: { id: "gid://shopify/Product/100", title: "Rise Up" },
              sku: "RISE-L",
              title: "White / L",
            },
            quantity: 2,
          },
          {
            cost: { amountPerQuantity: { amount: "10.00" } },
            merchandise: {
              id: "gid://shopify/ProductVariant/8",
              product: { title: "Skip" },
              title: "Skip",
            },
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
          item_id: "shopify_ZZ_100_7",
          item_name: "Rise Up",
          item_variant: "White / L",
          price: 20,
          quantity: 2,
          sku: "RISE-L",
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

test("ga4Event sends only to the measurement id and does nothing without gtag", () => {
  const host = globalThis as {
    window?: {
      dispatchEvent?: (event: Event) => boolean;
      gtag?: (...args: unknown[]) => void;
    };
  };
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
    const events: Event[] = [];
    host.window = {
      dispatchEvent: (event: Event) => {
        events.push(event);
        return true;
      },
      gtag: (...args: unknown[]) => {
        calls.push(args);
      },
    };
    assert.equal(
      ga4Event("add_to_cart", {
        currency: "USD",
        items: [
          {
            item_brand: "Shirtat",
            item_id: "shopify_ZZ_9389786923230_49263074410718",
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
    assert.equal(calls[0]?.[1], "add_to_cart");
    const payload = calls[0]?.[2] as {
      event_callback?: () => void;
      send_now?: boolean;
      send_to?: string;
      transport_type?: string;
    };
    assert.equal(payload.send_to, GA_MEASUREMENT_ID);
    assert.equal(payload.send_to, "G-6DT5S4QRGT");
    assert.equal(payload.send_now, true);
    assert.equal(payload.event_callback, undefined);
    assert.equal(payload.transport_type, undefined);
    assert.equal(JSON.stringify(payload).includes("AW-"), false);
    assert.equal(events.length, 1);
    assert.equal(events[0]?.type, "pagehide");
    const persisted =
      typeof PageTransitionEvent === "function" && events[0] instanceof PageTransitionEvent
        ? events[0].persisted
        : false;
    assert.equal(persisted, false);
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
