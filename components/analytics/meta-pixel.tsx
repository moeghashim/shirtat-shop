"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/lib/cart/client";
import { metaIsLive, subscribeMetaLive } from "@/lib/meta/queue";

const IDLE_TIMEOUT_MS = 1500;

interface PendingAdd {
  currency?: string;
  eventTime: number;
  price?: string;
  quantity: number;
  sourceUrl: string;
  title?: string;
  variantId?: string;
}

// fbevents.js stays async and is inserted only after this runs. Automated Chrome never starts it.
export function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const [live, setLive] = useState(false);
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const router = useRouter();
  const started = useRef(false);
  const pendingAdds = useRef<PendingAdd[]>([]);
  const quantities = useRef<Map<string, number> | null>(null);
  const cart = useCart((state) => state.data);
  const loading = useCart((state) => state.loading);
  const pendingLines = useCart((state) => state.pending.lines.size);

  useEffect(
    () =>
      subscribeMetaLive(() => {
        setLive(true);
        const queued = pendingAdds.current.splice(0);
        if (!queued.length) return;
        void import("@/lib/meta/client").then((mod) => {
          for (const add of queued) mod.trackAddToCart(add);
        });
      }),
    [],
  );

  useEffect(() => {
    if (!pixelId || navigator.webdriver) return;
    let cancelled = false;
    let idle = 0;
    let timer = 0;
    const start = () => {
      if (cancelled || started.current) return;
      started.current = true;
      void import("@/lib/meta/client").then((mod) => {
        if (!cancelled) mod.beginMeta((url) => router.push(url));
      });
    };
    // After load, so the tag is outside the LCP window. Idle runs it sooner; the timeout is the latest.
    const schedule = () => {
      if (cancelled) return;
      if (typeof window.requestIdleCallback === "function") {
        idle = window.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
        return;
      }
      timer = window.setTimeout(start, IDLE_TIMEOUT_MS);
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [pixelId, router]);

  useEffect(() => {
    if (loading) return;
    const eventTime = Math.floor(Date.now() / 1000);
    const sourceUrl = window.location.href;
    const next = new Map<string, number>();
    const adds: PendingAdd[] = [];
    for (const line of cart.lines.nodes) {
      next.set(line.id, line.quantity);
      const previous = quantities.current?.get(line.id) ?? 0;
      const delta = line.quantity - previous;
      if (!quantities.current || delta <= 0 || pendingLines > 0) continue;
      adds.push({
        currency: line.cost.amountPerQuantity.currencyCode,
        eventTime,
        price: line.cost.amountPerQuantity.amount,
        quantity: delta,
        sourceUrl,
        title: line.merchandise?.product.title,
        variantId: line.merchandise?.id,
      });
    }
    if (!quantities.current) {
      quantities.current = next;
      return;
    }
    if (pendingLines > 0) return;
    quantities.current = next;
    if (!adds.length) return;
    if (!metaIsLive()) {
      pendingAdds.current.push(...adds);
      return;
    }
    void import("@/lib/meta/client").then((mod) => {
      for (const add of adds) mod.trackAddToCart(add);
    });
  }, [cart, loading, pendingLines]);

  useEffect(() => {
    if (!live) return;
    const url = `${window.location.origin}${pathname}${search ? `?${search}` : ""}`;
    void import("@/lib/meta/client").then((mod) => mod.trackPageView(url));
  }, [live, pathname, search]);

  return null;
}
