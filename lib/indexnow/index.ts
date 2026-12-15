const HOST = "shirtat.co";
const ORIGIN = `https://${HOST}`;
const INDEXNOW_URL_LIMIT = 10_000;

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

const HANDLE = /^[a-z0-9][a-z0-9-]{0,254}$/;

export function isIndexNowKey(key: string): boolean {
  return /^[A-Za-z0-9-]{8,128}$/.test(key);
}

export function isBingVerificationCode(code: string): boolean {
  return /^[A-Za-z0-9]{8,128}$/.test(code);
}

export function indexNowKeyFromEnv(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim() ?? "";
  return isIndexNowKey(key) ? key : null;
}

export function bingVerificationCode(): string | null {
  const code = process.env.BING_SITE_VERIFICATION?.trim() ?? "";
  return isBingVerificationCode(code) ? code : null;
}

export function bingSiteAuthXml(code: string): string {
  return `<?xml version="1.0"?>\n<users>\n  <user>${code}</user>\n</users>\n`;
}

export function indexNowKeyBody(pathname: string): string | null {
  const key = indexNowKeyFromEnv();
  if (!key || pathname !== `/${key}.txt`) return null;
  return key;
}

export function productIndexNowUrls(handle: string): string[] {
  if (!HANDLE.test(handle)) return [];
  return [`${ORIGIN}/products/${handle}`, `${ORIGIN}/ar/products/${handle}`];
}

export function productWebhookHandle(payload: unknown): string | null {
  const record = asRecord(payload);
  const handle = record ? stringField(record, "handle") : null;
  return handle && HANDLE.test(handle) ? handle : null;
}

// products/delete sends the numeric id and omits the handle.
export function productWebhookId(payload: unknown): string | null {
  const record = asRecord(payload);
  if (!record) return null;
  const gid = stringField(record, "admin_graphql_api_id");
  const fromGid = gid?.match(/gid:\/\/shopify\/Product\/(\d+)/)?.[1];
  if (fromGid) return fromGid;
  return numericId(record.id);
}

export function handleForProductId(
  products: readonly { handle: string; id: string }[],
  productId: string,
): string | null {
  for (const product of products) {
    const id = product.id.match(/gid:\/\/shopify\/Product\/(\d+)/)?.[1] ?? numericId(product.id);
    if (id === productId && HANDLE.test(product.handle)) return product.handle;
  }
  return null;
}

export function indexNowUrlsForWebhook(topic: string, payload: unknown): string[] {
  if (!topic.startsWith("products/")) return [];
  const handle = productWebhookHandle(payload);
  if (!handle) return [];
  if (topic === "products/delete") return productIndexNowUrls(handle);
  if (topic !== "products/create" && topic !== "products/update") return [];
  const record = asRecord(payload);
  if (record?.status !== "active") return [];
  return productIndexNowUrls(handle);
}

export function sitemapLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decodeXml(match[1] ?? ""));
}

export function filterIndexNowUrls(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const url of urls) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      continue;
    }
    if (parsed.protocol !== "https:" || parsed.hostname !== HOST) continue;
    if (parsed.pathname.endsWith(".md") || parsed.pathname.endsWith(".txt")) continue;
    parsed.hash = "";
    const normalized = parsed.toString();
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    list.push(normalized);
    if (list.length >= INDEXNOW_URL_LIMIT) break;
  }
  return list;
}

export function indexNowRequestBody(key: string, urlList: readonly string[]) {
  return {
    host: HOST,
    key,
    keyLocation: `${ORIGIN}/${key}.txt`,
    urlList,
  };
}

function decodeXml(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function numericId(id: unknown): string | null {
  if (typeof id === "number" && Number.isInteger(id) && id > 0) return String(id);
  if (typeof id === "string" && /^[1-9]\d*$/.test(id)) return id;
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
