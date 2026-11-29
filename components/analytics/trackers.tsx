"use client";

import type { AnalyticsCart, CollectionViewPayload, ProductPayload } from "@shopify/hydrogen";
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
    if (!trackedRef.current) {
      const cart = isAnalyticsCart(cartState.data) ? cartState.data : null;
      getAnalytics()?.publish(AnalyticsEvent.CART_VIEWED, { cart });
      trackedRef.current = true;
    }
    if (ga4SentRef.current) return;
    const params = ga4ParamsForCart(cartState.data);
    if (!params) return;
    return ga4EventOnce("view_cart", params, () => {
      ga4SentRef.current = true;
    });
  }, [cartState.data, cartState.loading]);
  return null;
}

export function CollectionViewedTracker({
  collection,
}: {
  collection: CollectionViewPayload["collection"];
}) {
  const { handle, id } = collection;
  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.COLLECTION_VIEWED, { collection: { handle, id } });
  }, [handle, id]);
  return null;
}

export function PageViewedTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.PAGE_VIEWED, {
      url: `${window.location.origin}${pathname}${search ? `?${search}` : ""}`,
    });
  }, [pathname, search]);
  return null;
}

export function ProductViewedTracker({
  product,
  variantPromise,
}: {
  product: Pick<ProductDetails, "handle" | "id" | "title" | "vendor">;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const variant = use(variantPromise);
  const ga4HandleRef = useRef<string | null>(null);
  const trackedHandleRef = useRef<string | null>(null);

  useEffect(() => {
    if (!variant) return;
    if (trackedHandleRef.current !== product.handle) {
      const payload: ProductPayload = {
        id: product.id,
        price: variant.price as MoneyV2,
        quantity: 1,
        title: product.title,
        variantId: variant.id,
        variantTitle: variant.title,
        vendor: product.vendor ?? "",
      };
      getAnalytics()?.publish(AnalyticsEvent.PRODUCT_VIEWED, { products: [payload] });
      trackedHandleRef.current = product.handle;
    }
    if (ga4HandleRef.current === product.handle) return;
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
    if (!params) return;
    const handle = product.handle;
    return ga4EventOnce("view_item", params, () => {
      ga4HandleRef.current = handle;
    });
  }, [product, variant]);
  return null;
}

export function SearchViewedTracker({ searchTerm }: { searchTerm: string }) {
  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.SEARCH_VIEWED, { searchTerm });
  }, [searchTerm]);
  return null;
}

function isAnalyticsCart(cart: Record<string, unknown>): cart is AnalyticsCart {
  return Boolean(cart.id && cart.updatedAt && cart.lines);
}
