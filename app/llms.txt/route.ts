import { categoryCollection } from "@/lib/collections/categories";
import { getCollections } from "@/lib/collections/server";
import { EGYPTIAN_HANDLE } from "@/lib/collections/theme";
import { renderLlmsTxt } from "@/lib/markdown/llms";
import { getShopPolicies } from "@/lib/policies/server";
import { getProductIndex } from "@/lib/product/server";

const HEADERS = {
  "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
  "Content-Type": "text/plain; charset=utf-8",
};

export async function GET(): Promise<Response> {
  const [collections, policies, products] = await Promise.all([
    getCollections({ limit: 250 }).catch(() => []),
    getShopPolicies().catch(() => []),
    getProductIndex().catch(() => []),
  ]);
  const egyptian = categoryCollection(EGYPTIAN_HANDLE);
  const listed =
    egyptian && !collections.some((collection) => collection.handle === EGYPTIAN_HANDLE)
      ? [...collections, egyptian]
      : collections;
  return new Response(renderLlmsTxt({ collections: listed, policies, products }), {
    headers: HEADERS,
  });
}
