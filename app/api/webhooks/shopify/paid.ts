import { del, put } from "@vercel/blob";

import { notifyGa4Purchase } from "@/lib/analytics/ga4-server";
import { routeOrderToPods } from "@/lib/catalog/pod";
import type { ShopifyOrderPayload } from "@/lib/catalog/printify";
import { handleCustomOrder } from "@/lib/custom/order";
import { notifyMetaPurchase } from "@/lib/meta/server";

export type PaidEffect = "custom" | "ga4" | "meta" | "pod";

export interface PaidEffects {
  claim: (orderId: string, effect: PaidEffect) => Promise<"claimed" | "done">;
  custom: (order: ShopifyOrderPayload) => Promise<unknown>;
  ga4: (order: unknown) => Promise<unknown>;
  meta: (order: unknown) => Promise<unknown>;
  pod: (order: ShopifyOrderPayload) => Promise<unknown>;
  release: (orderId: string, effect: PaidEffect) => Promise<void>;
}

const EFFECTS: PaidEffect[] = ["custom", "ga4", "meta", "pod"];

/** Runs each paid-order effect once. A second delivery skips effects that already claimed. */
export async function runPaidEffects(
  order: unknown,
  effects: PaidEffects,
): Promise<Record<PaidEffect, "done" | "failed" | "skipped">> {
  const orderId = shopifyOrderId(order);
  const result = {
    custom: "skipped",
    ga4: "skipped",
    meta: "skipped",
    pod: "skipped",
  } as Record<PaidEffect, "done" | "failed" | "skipped">;
  if (!orderId) return result;
  await Promise.all(
    EFFECTS.map(async (effect) => {
      const claim = await effects.claim(orderId, effect);
      if (claim === "done") return;
      try {
        const value = await effects[effect](order as ShopifyOrderPayload);
        if (value === "failed") throw new Error(effect);
        result[effect] = "done";
      } catch (error) {
        await effects.release(orderId, effect).catch(() => undefined);
        result[effect] = "failed";
        console.error(`[webhook] ${effect}`, error instanceof Error ? error.name : "error");
      }
    }),
  );
  return result;
}

export async function settlePaidOrder(
  order: unknown,
): Promise<Record<PaidEffect, "done" | "failed" | "skipped">> {
  return runPaidEffects(order, {
    claim: claimPaidEffect,
    custom: (paid) => handleCustomOrder(paid),
    ga4: (paid) => notifyGa4Purchase(paid),
    meta: (paid) => notifyMetaPurchase(paid),
    pod: (paid) => routeOrderToPods(paid),
    release: releasePaidEffect,
  });
}

function shopifyOrderId(order: unknown): string | null {
  if (!order || typeof order !== "object") return null;
  const id = (order as { id?: unknown }).id;
  if (typeof id === "number" && Number.isFinite(id)) return String(id);
  if (typeof id === "string" && id.trim()) return id.trim();
  return null;
}

function claimPath(orderId: string, effect: PaidEffect): string {
  return `webhooks/paid/${orderId}/${effect}`;
}

async function claimPaidEffect(orderId: string, effect: PaidEffect): Promise<"claimed" | "done"> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return "claimed";
  try {
    await put(claimPath(orderId, effect), "1", {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "text/plain",
    });
    return "claimed";
  } catch (error) {
    if (blobAlreadyExists(error)) return "done";
    console.error("[webhook] paid claim", effect);
    return "claimed";
  }
}

async function releasePaidEffect(orderId: string, effect: PaidEffect): Promise<void> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  await del(claimPath(orderId, effect));
}

function blobAlreadyExists(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const name = "name" in error ? String(error.name) : "";
  const message = "message" in error ? String(error.message) : "";
  return name === "BlobAlreadyExistsError" || /already exists/i.test(message);
}
