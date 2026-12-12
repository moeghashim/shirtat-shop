import crypto from "node:crypto";

import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  getCollectionChangeTags,
  getMetaobjectChangeTags,
  getProductChangeTags,
} from "@/lib/cache-tags/server";
import type { ResourceAction } from "@/lib/cache-tags/types";
import { getNumericShopifyId } from "@/lib/shopify/id/server";

const PUBLISH_WINDOW_MS = 2 * 60 * 1000;

export function verifyShopifyWebhook(
  body: string,
  hmacHeader: string | null,
  secret: string,
): boolean {
  if (!hmacHeader) return false;

  const expected = crypto.createHmac("sha256", secret).update(body, "utf8").digest();
  const received = Buffer.from(hmacHeader, "base64");

  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

export function shopifyWebhookTags(topic: string, payload: unknown): string[] {
  if (topic.startsWith("products/")) return productTags(topic, payload);
  if (topic.startsWith("collections/")) return collectionTags(topic, payload);
  if (topic.startsWith("metaobjects/")) return metaobjectTags(payload);
  return [];
}

function productTags(topic: string, payload: unknown): string[] {
  const record = asRecord(payload);
  const action = resourceAction(topic);
  const tags = getProductChangeTags({
    action,
    handle: record ? stringField(record, "handle") : null,
    id: gidFor(record, "Product"),
  });
  // A publish is a listing change even when the webhook does not list changed fields.
  if (action === "update" && justPublished(record) && !tags.includes(CACHE_TAGS.productsIndex)) {
    tags.unshift(CACHE_TAGS.productsIndex);
  }
  return tags;
}

function collectionTags(topic: string, payload: unknown): string[] {
  const record = asRecord(payload);
  return getCollectionChangeTags({
    action: resourceAction(topic),
    handle: record ? stringField(record, "handle") : null,
    id: gidFor(record, "Collection"),
  });
}

function metaobjectTags(payload: unknown): string[] {
  const record = asRecord(payload);
  return getMetaobjectChangeTags({
    handle: record ? stringField(record, "handle") : null,
    id: gidFor(record, "Metaobject"),
    type: record ? stringField(record, "type") : null,
  });
}

function resourceAction(topic: string): ResourceAction {
  if (topic.endsWith("/create")) return "create";
  if (topic.endsWith("/delete")) return "delete";
  return "update";
}

function gidFor(record: Record<string, unknown> | null, type: string): string | null {
  if (!record) return null;
  const gid = stringField(record, "admin_graphql_api_id");
  if (gid) return gid;
  const numericId = entityNumericId(record);
  return numericId ? `gid://shopify/${type}/${numericId}` : null;
}

function justPublished(record: Record<string, unknown> | null): boolean {
  if (!record || record.status !== "active") return false;
  const published = Date.parse(stringField(record, "published_at") ?? "");
  const updated = Date.parse(stringField(record, "updated_at") ?? "");
  if (!Number.isFinite(published) || !Number.isFinite(updated)) return false;
  return Math.abs(updated - published) <= PUBLISH_WINDOW_MS;
}

function entityNumericId(record: Record<string, unknown>): string | null {
  const gid = stringField(record, "admin_graphql_api_id");
  if (gid) return getNumericShopifyId(gid);
  return restId(record.id);
}

function restId(id: unknown): string | null {
  if (typeof id === "number" && Number.isInteger(id)) return String(id);
  if (typeof id === "string" && /^\d+$/.test(id)) return id;
  return null;
}

function stringField(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
