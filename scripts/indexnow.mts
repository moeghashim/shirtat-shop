import { sitemapLocs } from "@/lib/indexnow";
import { submitIndexNow } from "@/lib/indexnow/server";

const SITEMAP_INDEX = "https://shirtat.co/sitemap.xml";

function usage(): never {
  console.error(
    "Usage: INDEXNOW_KEY=... node --experimental-strip-types --import ./scripts/register-ts.mjs scripts/indexnow.mts [--sitemap] [https://shirtat.co/...] ",
  );
  process.exit(1);
}

async function urlsFromSitemap(): Promise<string[]> {
  const index = await fetch(SITEMAP_INDEX);
  if (!index.ok) throw new Error(`sitemap index ${index.status}`);
  const shards = sitemapLocs(await index.text()).filter((url) => url.endsWith(".xml"));
  const pages = await Promise.all(
    shards.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${url} ${response.status}`);
      return sitemapLocs(await response.text());
    }),
  );
  return pages.flat();
}

const args = process.argv.slice(2);
const fromSitemap = args.includes("--sitemap");
const explicit = args.filter((arg) => arg.startsWith("https://"));
if (!fromSitemap && explicit.length === 0) usage();

const urls = [...explicit, ...(fromSitemap ? await urlsFromSitemap() : [])];
const result = await submitIndexNow(urls);
console.log(JSON.stringify(result));
if ("skipped" in result || (result.status !== 200 && result.status !== 202)) process.exit(1);
