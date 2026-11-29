"use client";

import { useLayoutEffect } from "react";

import { useCart } from "@/lib/cart/client";

import {
  confirmedAddDelta,
  ga4EcommerceParams,
  ga4EventOnce,
  lineSku,
  type Ga4TrackedCart,
} from "./ga4-events";

const WATCH_INTERVAL_MS = 100;
const WATCH_MS = 20_000;

let snapshot: Ga4TrackedCart | null = null;
let version = 0;

export function cartSnapshotVersion(): number {
  return version;
}

export function readCartSnapshot(): Ga4TrackedCart | null {
  return snapshot;
}

export function CartGa4Snapshot() {
  const state = useCart((current) => current);
  useLayoutEffect(() => {
    snapshot = state;
    version += 1;
  });
  return null;
}

export function watchGa4Add(input: {
  baselineVersion: number;
  currency: string;
  previousQuantity: number;
  productId: string;
  productName: string;
  unitPrice: string;
  variantId: string;
  variantTitle: string;
}): void {
  if (typeof window === "undefined") return;
  const deadline = Date.now() + WATCH_MS;
  const tick = () => {
    if (cartSnapshotVersion() <= input.baselineVersion) {
      if (Date.now() < deadline) window.setTimeout(tick, WATCH_INTERVAL_MS);
      return;
    }
    const cart = readCartSnapshot();
    if (!cart) return;
    const delta = confirmedAddDelta(cart, input.variantId, input.previousQuantity);
    if (delta === null) {
      if (Date.now() < deadline) window.setTimeout(tick, WATCH_INTERVAL_MS);
      return;
    }
    if (delta <= 0) return;
    const params = ga4EcommerceParams({
      currency: input.currency,
      items: [
        {
          id: input.variantId,
          name: input.productName,
          price: input.unitPrice,
          productId: input.productId,
          quantity: delta,
          sku: lineSku(cart, input.variantId),
          variant: input.variantTitle,
        },
      ],
    });
    if (params) ga4EventOnce("add_to_cart", params);
  };
  window.setTimeout(tick, 0);
}
