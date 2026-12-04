import { get, put } from "@vercel/blob";

import {
  filterIndexNowUrls,
  handleForProductId,
  INDEXNOW_ENDPOINT,
  indexNowKeyFromEnv,
  indexNowRequestBody,
  indexNowUrlsForWebhook,
  productIndexNowUrls,
  productWebhookHandle,
  productWebhookId,
} from "@/lib/indexnow";
import { getProductIndex } from "@/lib/product/server";

export type IndexNowResult =
  | { skipped: "environment" | "key" | "urls" }
  | { status: number; submitted: number };

const HANDLE_PREFIX = "indexnow/handles/";

export async function indexNowUrlsForDelivery(topic: string, payload: unknown): Promise<string[]> {
  if (!process.env.INDEXNOW_KEY) return [];
  const urls = indexNowUrlsForWebhook(topic, payload);
  if (!topic.startsWith("products/")) return urls;

  const productId = productWebhookId(payload);
  const handle = productWebhookHandle(payload);
  if (productId && handle && topic !== "products/delete") {
    await rememberProductHandle(productId, handle);
  }
  if (urls.length > 0 || topic !== "products/delete" || !productId) return urls;

  const remembered = await recalledProductHandle(productId);
  if (remembered) return productIndexNowUrls(remembered);

  // Read before this webhook expires the catalog cache. A miss cannot recover a product Shopify has already deleted.
  try {
    const fromCatalog = handleForProductId(await getProductIndex(), productId);
    return fromCatalog ? productIndexNowUrls(fromCatalog) : [];
  } catch (error: unknown) {
    console.error("[indexnow]", error instanceof Error ? error.name : "error");
    return [];
  }
}

async function rememberProductHandle(id: string, handle: string): Promise<void> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await put(`${HANDLE_PREFIX}${id}.txt`, handle, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 0,
      contentType: "text/plain",
    });
  } catch {
    // A failed write leaves the catalog cache as the delete fallback.
  }
}

async function recalledProductHandle(id: string): Promise<string | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const result = await get(`${HANDLE_PREFIX}${id}.txt`, { access: "private", useCache: false });
    if (!result?.stream) return null;
    const handle = (await new Response(result.stream).text()).trim();
    return productIndexNowUrls(handle).length > 0 ? handle : null;
  } catch {
    return null;
  }
}

export async function submitIndexNow(
  urls: readonly string[],
  fetchImpl: typeof fetch = fetch,
): Promise<IndexNowResult> {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { skipped: "environment" };
  }
  const key = indexNowKeyFromEnv();
  if (!key) return { skipped: "key" };
  const urlList = filterIndexNowUrls(urls);
  if (urlList.length === 0) return { skipped: "urls" };
  const response = await fetchImpl(INDEXNOW_ENDPOINT, {
    body: JSON.stringify(indexNowRequestBody(key, urlList)),
    headers: { "Content-Type": "application/json; charset=utf-8" },
    method: "POST",
  });
  return { status: response.status, submitted: urlList.length };
}
