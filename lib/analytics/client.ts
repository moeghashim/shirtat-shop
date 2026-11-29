"use client";

import {
  AnalyticsEvent,
  type StorefrontAnalytics,
  type StorefrontAnalyticsDestination,
} from "@shopify/hydrogen";

import {
  browserAdClicksAllowed,
  decorateCheckoutUrl,
  readAdClicks,
  readGaCheckoutIds,
  type AdClickIds,
} from "@/lib/analytics";

export { AnalyticsEvent };

let analytics: StorefrontAnalytics | null = null;

export function addAnalyticsDestination(destination: StorefrontAnalyticsDestination): () => void {
  return getAnalytics()?.addDestination(destination) ?? (() => {});
}

export function getAnalytics(): StorefrontAnalytics | null {
  if (typeof window === "undefined") return null;
  if (analytics) return analytics;
  analytics = window.Shopify?.analytics ?? null;
  return analytics;
}

// The conversion linker writes _gl onto cross-domain anchors on mousedown. A hidden anchor reads it.
export function decorateCheckoutUrlFromBrowser(url: string): string {
  if (typeof document === "undefined") return url;
  const ga = readGaCheckoutIds(document.cookie);
  if (!browserAdClicksAllowed()) return decorateCheckoutUrl(url, { ga });
  const clicks = readAdClicks(document.cookie);
  const gl = readGtagLinkerParam(linkerTargets(url, clicks));
  return decorateCheckoutUrl(url, { clicks, ga, gl });
}

function linkerTargets(url: string, clicks: AdClickIds): string[] {
  const targets: string[] = [];
  try {
    const parsed = new URL(url, window.location.href);
    if (parsed.hostname !== window.location.hostname) targets.push(parsed.href);
  } catch {
    // The checkout URL is still decorated with the stored click ids.
  }
  if (clicks.gclid || clicks.gbraid || clicks.wbraid || clicks.gl) {
    targets.push("https://checkout.shirtat.co/", "https://shop.app/");
  }
  return targets;
}

function readGtagLinkerParam(targets: string[]): string | null {
  const decorators = (window as Window & { google_tag_data?: { gl?: { decorators?: unknown[] } } })
    .google_tag_data?.gl?.decorators;
  if (!decorators?.length || !document.body) return null;
  for (const target of targets) {
    const anchor = document.createElement("a");
    anchor.href = target;
    anchor.hidden = true;
    anchor.tabIndex = -1;
    anchor.setAttribute("aria-hidden", "true");
    document.body.appendChild(anchor);
    try {
      anchor.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true }));
      const gl = new URL(anchor.href, window.location.href).searchParams.get("_gl");
      if (gl) return gl;
    } catch {
      // Checkout still carries gclid, gbraid, and wbraid.
    } finally {
      anchor.remove();
    }
  }
  return null;
}
