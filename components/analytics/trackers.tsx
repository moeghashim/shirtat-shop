"use client";

import type {
  AnalyticsCart,
  CollectionViewPayload,
  ProductPayload,
  StorefrontAnalytics,
} from "@shopify/hydrogen";
import type { MoneyV2 } from "@shopify/hydrogen/storefront-api-types";
import { usePathname, useSearchParams } from "next/navigation";
import { use, useEffect, useRef } from "react";

import { AnalyticsEvent, getAnalytics } from "@/lib/analytics/client";
import { ga4EcommerceParams, ga4EventOnce, ga4ParamsForCart } from "@/lib/analytics/ga4-events";
import { useCart } from "@/lib/cart/client";
import type { ProductDetails, ProductVariant } from "@/lib/product/types";

export function CartViewedTracker() {
  const cartState = useCart((state) => state);
  const ga4SentRef = useRef(false);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (cartState.loading) return;
    let stopShopify = () => {};
    if (!trackedRef.current) {
      const cart = isAnalyticsCart(cartState.data) ? cartState.data : null;
      stopShopify = publishWhenReady((bus) => {
        if (trackedRef.current) return;
        bus.publish(AnalyticsEvent.CART_VIEWED, { cart });
        trackedRef.current = true;
      });
    }
    let stopGa4 = () => {};
    if (!ga4SentRef.current) {
      const params = ga4ParamsForCart(cartState.data);
      if (params) {
        stopGa4 = ga4EventOnce("view_cart", params, () => {
          ga4SentRef.current = true;
        });
      }
    }
    return () => {
      stopShopify();
      stopGa4();
    };
  }, [cartState.data, cartState.loading]);
  return null;
}

export function CartDrawerViewedTracker({ open }: { open: boolean }) {
  const cartState = useCart((state) => state);
  const trackedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      trackedRef.current = false;
      return;
    }
    if (cartState.loading || trackedRef.current) return;
    const cart = isAnalyticsCart(cartState.data) ? cartState.data : null;
    return publishWhenReady((bus) => {
      if (trackedRef.current) return;
      bus.publish(AnalyticsEvent.CART_VIEWED, { cart });
      trackedRef.current = true;
    });
  }, [cartState.data, cartState.loading, open]);
  return null;
}

export function CollectionViewedTracker({
  collection,
}: {
  collection: CollectionViewPayload["collection"];
}) {
  const { handle, id } = collection;
  useEffect(() => {
    return publishWhenReady((bus) => {
      bus.publish(AnalyticsEvent.COLLECTION_VIEWED, { collection: { handle, id } });
    });
  }, [handle, id]);
  return null;
}

export function PageViewedTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    const url = `${window.location.origin}${pathname}${search ? `?${search}` : ""}`;
    return publishWhenReady((bus) => {
      bus.publish(AnalyticsEvent.PAGE_VIEWED, { url });
    });
  }, [pathname, search]);
  return null;
}

export function publishProductViewed(
  product: Omit<ProductPayload, "price"> & { price: { amount: string; currencyCode: string } },
): () => void {
  if (!product.id || !product.variantId || !product.variantTitle || !product.vendor)
    return () => {};
  const payload: ProductPayload = { ...product, price: product.price as MoneyV2 };
  return publishWhenReady((bus) => {
    bus.publish(AnalyticsEvent.PRODUCT_VIEWED, { products: [payload] });
  });
}

export function ProductViewedTracker({
  product,
  variantPromise,
}: {
  product: Pick<ProductDetails, "handle" | "id" | "title" | "vendor">;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const variant = use(variantPromise);
  const ga4VariantRef = useRef<string | null>(null);
  const trackedVariantRef = useRef<string | null>(null);

  useEffect(() => {
    if (!variant) return;
    const variantId = variant.id;
    let stopShopify = () => {};
    if (trackedVariantRef.current !== variantId) {
      const payload: ProductPayload = {
        id: product.id,
        price: variant.price as MoneyV2,
        quantity: 1,
        title: product.title,
        variantId,
        variantTitle: variant.title,
        vendor: product.vendor ?? "",
      };
      stopShopify = publishWhenReady((bus) => {
        if (trackedVariantRef.current === variantId) return;
        bus.publish(AnalyticsEvent.PRODUCT_VIEWED, { products: [payload] });
        trackedVariantRef.current = variantId;
      });
    }
    let stopGa4 = () => {};
    if (ga4VariantRef.current !== variantId) {
      const params = ga4EcommerceParams({
        currency: variant.price.currencyCode,
        items: [
          {
            id: variant.id,
            name: variant.productTitle,
            price: variant.price.amount,
            productId: variant.productId,
            quantity: 1,
            variant: variant.title,
          },
        ],
      });
      if (params) {
        stopGa4 = ga4EventOnce("view_item", params, () => {
          ga4VariantRef.current = variantId;
        });
      }
    }
    return () => {
      stopShopify();
      stopGa4();
    };
  }, [product, variant]);
  return null;
}

export function SearchViewedTracker({ searchTerm }: { searchTerm: string }) {
  useEffect(() => {
    const term = searchTerm.trim();
    if (!term) return;
    return publishWhenReady((bus) => {
      bus.publish(AnalyticsEvent.SEARCH_VIEWED, { searchTerm: term });
    });
  }, [searchTerm]);
  return null;
}

function publishWhenReady(publish: (bus: StorefrontAnalytics) => void): () => void {
  const send = () => {
    const bus = getAnalytics();
    if (!bus) return false;
    publish(bus);
    return true;
  };
  if (send()) return () => {};
  const timer = window.setInterval(() => {
    if (send()) window.clearInterval(timer);
  }, 250);
  const stop = window.setTimeout(() => window.clearInterval(timer), 5000);
  return () => {
    window.clearInterval(timer);
    window.clearTimeout(stop);
  };
}

function isAnalyticsCart(cart: Record<string, unknown>): cart is AnalyticsCart {
  return Boolean(cart.id && cart.updatedAt && cart.lines);
}
