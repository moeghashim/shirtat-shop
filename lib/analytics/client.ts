"use client";

import {
  AnalyticsEvent,
  type StorefrontAnalytics,
  type StorefrontAnalyticsDestination,
} from "@shopify/hydrogen";

import {
  AD_CLICK_MAX_AGE_SECONDS,
  adClickCookieDomain,
  browserAdClicksAllowed,
  decorateCheckoutUrl,
  landingFromCookie,
  META_FBC_COOKIE,
  META_FBP_COOKIE,
  readAdClicks,
  readGaCheckoutIds,
  type AdClickIds,
  type LandingAttribution,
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
let cartAttributeQueue: Promise<void> = Promise.resolve();
let cartAttributeWritesSealed = false;

export function cartAttributeWritesAreSealed(): boolean {
  return cartAttributeWritesSealed;
}

export function sealCartAttributeWrites(): void {
  cartAttributeWritesSealed = true;
}

export function unsealCartAttributeWrites(): void {
  cartAttributeWritesSealed = false;
}

export function writeCartAttributes(
  attributes: Array<{ key: string; value: string }>,
  options?: { checkout?: boolean },
): Promise<boolean> {
  if (cartAttributeWritesSealed && !options?.checkout) return Promise.resolve(false);
  const run = cartAttributeQueue.then(() => postCartAttributes(attributes));
  cartAttributeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function promoteMetaBrowserCookies(landing: LandingAttribution): void {
  if (typeof document === "undefined" || !browserAdClicksAllowed()) return;
  if (landing.fbp) writeSharedCookie(META_FBP_COOKIE, landing.fbp);
  if (landing.fbc) writeSharedCookie(META_FBC_COOKIE, landing.fbc);
}

export function decorateCheckoutUrlFromBrowser(url: string): string {
  if (typeof document === "undefined") return url;
  const ga = readGaCheckoutIds(document.cookie);
  if (!browserAdClicksAllowed()) return decorateCheckoutUrl(url, { ga });
  const clicks = readAdClicks(document.cookie);
  const landing = landingFromCookie(document.cookie);
  promoteMetaBrowserCookies(landing);
  const gl = readGtagLinkerParam(linkerTargets(url, clicks));
  return decorateCheckoutUrl(url, { clicks, ga, gl, landing });
}

function writeSharedCookie(name: string, value: string): void {
  const domain = adClickCookieDomain(location.hostname);
  const secure = location.protocol === "https:" ? "; Secure" : "";
  const domainAttr = domain ? `; Domain=${domain}` : "";
  document.cookie = `${name}=${value}; Max-Age=${AD_CLICK_MAX_AGE_SECONDS}; Path=/; SameSite=Lax${domainAttr}${secure}`;
}

async function postCartAttributes(
  attributes: Array<{ key: string; value: string }>,
): Promise<boolean> {
  try {
    const response = await fetch("/api/cart", {
      body: JSON.stringify({ attributes }),
      credentials: "same-origin",
      headers: { accept: "application/json", "content-type": "application/json" },
      method: "POST",
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) return false;
    const payload: unknown = await response.json().catch(() => null);
    if (!payload || typeof payload !== "object") return true;
    const errors = (payload as { userErrors?: unknown }).userErrors;
    return !Array.isArray(errors) || errors.length === 0;
  } catch {
    return false;
  }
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
