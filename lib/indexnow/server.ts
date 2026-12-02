import {
  filterIndexNowUrls,
  INDEXNOW_ENDPOINT,
  indexNowKeyFromEnv,
  indexNowRequestBody,
} from "@/lib/indexnow";

export type IndexNowResult =
  | { skipped: "environment" | "key" | "urls" }
  | { status: number; submitted: number };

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
