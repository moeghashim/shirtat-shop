"use client";

import { useEffect, useRef } from "react";

import {
  browserAdClicksAllowed,
  cartAttributesEqual,
  landingFromCookie,
  withLandingAttributes,
} from "@/lib/analytics";
import {
  cartAttributeWritesAreSealed,
  promoteMetaBrowserCookies,
  unsealCartAttributeWrites,
  writeCartAttributes,
} from "@/lib/analytics/client";
import { useCart, useCartActions } from "@/lib/cart/client";

const EMPTY_ATTRIBUTES: ReadonlyArray<{ key: string; value?: string | null }> = [];
const FBP_WAIT_MS = 2000;

export function LandingAttributeSync() {
  const cartId = useCart((state) => state.data?.id ?? null);
  const attributes = useCart((state) => state.data?.attributes ?? EMPTY_ATTRIBUTES);
  const busy = useCart(
    (state) => state.loading || Boolean(state.pending.attributes) || state.pending.lines.size > 0,
  );
  const { refresh } = useCartActions();
  const sent = useRef<string | null>(null);

  useEffect(() => {
    const sync = () => {
      if (!cartId || busy) return;
      if (cartAttributeWritesAreSealed() || !browserAdClicksAllowed()) return;
      const landing = landingFromCookie(document.cookie);
      promoteMetaBrowserCookies(landing);
      const next = withLandingAttributes(attributes, landing);
      if (cartAttributesEqual(attributes, next)) return;
      const fingerprint = JSON.stringify(next);
      if (sent.current === fingerprint) return;
      sent.current = fingerprint;
      void writeCartAttributes(next).then((ok) => {
        if (ok) refresh();
        else sent.current = null;
      });
    };
    const release = () => {
      unsealCartAttributeWrites();
      sent.current = null;
      sync();
    };
    window.addEventListener("pageshow", release);
    sync();
    const timer = window.setTimeout(sync, FBP_WAIT_MS);
    return () => {
      window.removeEventListener("pageshow", release);
      window.clearTimeout(timer);
    };
  }, [attributes, busy, cartId, refresh]);

  return null;
}
