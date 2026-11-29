"use client";

import { createCartComponents } from "@shopify/hydrogen/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { useAgentCartPending } from "@/lib/agent/cart/client";
import { ga4EventThen, ga4ParamsForCart, whenGoogleTagReady } from "@/lib/analytics/ga4-events";
import { prepareCheckoutAction } from "@/lib/cart/action";

import type { cartHandlers } from "./request";

export const { CartProvider, useCart, useCartActions, useCartForm, useSuspenseCart } =
  createCartComponents<typeof cartHandlers>();

export function useCheckout() {
  const agentPending = useAgentCartPending();
  const cartState = useCart((state) => state);
  const { data: cart, loading, pending, revalidating } = cartState;
  const isUpdatingCart = Boolean(
    agentPending ||
    loading ||
    revalidating ||
    pending.attributes ||
    pending.cost ||
    pending.discountCodes.size ||
    pending.lines.size ||
    pending.note,
  );
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const checkoutErrorId = useId();
  const attempt = useRef<object | null>(null);
  const latestCartState = useRef(cartState);
  const isCheckoutDisabled = isUpdatingCart || isCheckingOut || !cart.lines.nodes.length;

  useLayoutEffect(() => {
    latestCartState.current = cartState;
    if (attempt.current && isUpdatingCart) {
      attempt.current = null;
      setIsCheckingOut(false);
      setCheckoutError(
        "Your cart changed. Wait for it to finish updating, then try checkout again.",
      );
    }
  }, [cartState, isUpdatingCart]);

  useEffect(() => {
    const resetCheckout = () => {
      attempt.current = null;
      setIsCheckingOut(false);
      setCheckoutError(null);
    };
    window.addEventListener("pageshow", resetCheckout);
    return () => {
      attempt.current = null;
      window.removeEventListener("pageshow", resetCheckout);
    };
  }, []);

  async function handleCheckout() {
    if (isCheckoutDisabled || attempt.current) return;
    const currentAttempt = {};
    attempt.current = currentAttempt;
    setCheckoutError(null);
    setIsCheckingOut(true);

    try {
      const checkoutPromise = prepareCheckoutAction();
      void checkoutPromise.catch(() => undefined);
      const checkoutParams = ga4ParamsForCart(cart);
      let trackMeta: (() => void) | null = null;
      try {
        const [meta, analytics] = await Promise.all([
          import("@/lib/meta/client"),
          import("@/lib/analytics"),
        ]);
        if (attempt.current !== currentAttempt) return;
        // Refreshing the cart store here cancels checkout.
        await meta.recordCheckoutConsent(
          latestCartState.current.data.attributes,
          analytics.readGaCheckoutIds(document.cookie),
        );
        if (process.env.NEXT_PUBLIC_META_PIXEL_ID) {
          const lines = cart.lines.nodes.map((line) => ({
            price: line.cost.amountPerQuantity.amount,
            quantity: line.quantity,
            variantId: line.merchandise?.id,
          }));
          const currency = cart.cost.totalAmount.currencyCode;
          const value = cart.cost.totalAmount.amount;
          trackMeta = () => {
            meta.trackInitiateCheckout({ currency, lines, value });
          };
        }
      } catch {
        if (attempt.current !== currentAttempt) return;
      }
      if (attempt.current !== currentAttempt) return;
      const { checkoutUrl } = await checkoutPromise;
      if (attempt.current !== currentAttempt) return;
      if (latestCartState.current.data !== cart) {
        setCheckoutError("Your cart changed. Please try checkout again.");
      } else if (!checkoutUrl) {
        setCheckoutError("Checkout is unavailable. Refresh your cart and try again.");
      } else {
        let destination = checkoutUrl;
        try {
          const analytics = await import("@/lib/analytics/client");
          if (attempt.current !== currentAttempt) return;
          destination = analytics.decorateCheckoutUrlFromBrowser(checkoutUrl);
        } catch {
          destination = checkoutUrl;
        }
        if (attempt.current !== currentAttempt) return;
        await whenGoogleTagReady(800);
        if (attempt.current !== currentAttempt) return;
        try {
          if (checkoutParams) await ga4EventThen("begin_checkout", checkoutParams);
          trackMeta?.();
        } catch {
          if (attempt.current !== currentAttempt) return;
        }
        if (attempt.current !== currentAttempt) return;
        window.location.href = destination;
        return;
      }
    } catch {
      if (attempt.current !== currentAttempt) return;
      setCheckoutError("We couldn't start checkout. Please try again.");
    }

    attempt.current = null;
    setIsCheckingOut(false);
  }

  return {
    checkoutError,
    checkoutErrorId,
    handleCheckout,
    isCheckingOut,
    isCheckoutDisabled,
    isUpdatingCart,
  };
}
