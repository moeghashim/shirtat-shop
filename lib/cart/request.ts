import { createCartServerHandlers, getCartId, type StorefrontClient } from "@shopify/hydrogen";

import type { getHydrogenCustomerSession } from "@/lib/auth/request";
import { cartBuyerCountry, updateCartBuyerCountry } from "@/lib/cart/buyer";
import { isSupportedCountry } from "@/lib/commerce";
import {
  codesWithDesignerShipping,
  DESIGNER_FREE_SHIPPING_CODE,
} from "@/lib/creators/discount-code";
import { CART_FRAGMENT } from "@/lib/shopify/fragments/cart";

// Hydrogen's cart actions have no buyer-country intent. `{ buyerCountry: true }` updates the cart to the request's country before any other action.
const BUYER_COUNTRY_BODY = "buyerCountry";

type CartRoute = {
  get: (context: CartRouteContext) => Promise<{ data: { cart: object | null }; type: string }>;
  post: ((context: CartRouteContext) => Promise<unknown>) & { method: string; pathname: string };
};

type CartRouteContext = {
  request: Request;
  storefrontClient: Pick<StorefrontClient, "graphql" | "requestContext">;
};

function isBuyerCountryRequest(body: unknown): boolean {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  const record = body as Record<string, unknown>;
  return (
    record[BUYER_COUNTRY_BODY] === true &&
    record.lines === undefined &&
    record.discountCodes === undefined &&
    record.attributes === undefined &&
    record.note === undefined
  );
}

async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json")) return null;
  try {
    return await request.clone().json();
  } catch {
    return null;
  }
}

function cartDiscountCodes(result: unknown): { applicable: boolean; code: string }[] | null {
  if (!result || typeof result !== "object" || !("data" in result)) return null;
  const data = result.data;
  if (!data || typeof data !== "object" || !("cart" in data)) return null;
  const cart = data.cart;
  if (!cart || typeof cart !== "object" || !("discountCodes" in cart)) return null;
  if (!Array.isArray(cart.discountCodes)) return null;
  return cart.discountCodes.flatMap((entry) => {
    if (!entry || typeof entry !== "object" || !("code" in entry)) return [];
    if (typeof entry.code !== "string" || !entry.code) return [];
    return [{ applicable: "applicable" in entry && entry.applicable === true, code: entry.code }];
  });
}

/** FREESHIP is added only when Shopify has applied the designer code. */
async function addDesignerFreeShipping(
  context: CartRouteContext,
  post: CartRoute["post"],
  result: unknown,
): Promise<unknown> {
  const codes = cartDiscountCodes(result);
  if (!codes?.length) return result;
  const next = codesWithDesignerShipping(codes);
  if (next.length === codes.length) return result;
  try {
    const updated = await post({
      request: new Request(context.request.url, {
        body: JSON.stringify({ discountCodes: next }),
        headers: {
          "content-type": "application/json",
          cookie: context.request.headers.get("cookie") ?? "",
        },
        method: "POST",
      }),
      storefrontClient: context.storefrontClient,
    });
    const updatedCodes = cartDiscountCodes(updated);
    if (
      updatedCodes?.some(
        (entry) => entry.applicable && entry.code.toUpperCase() === DESIGNER_FREE_SHIPPING_CODE,
      )
    )
      return updated;
  } catch {
    // The designer code is already on the cart.
  }
  return result;
}

function withBuyerCountry<T extends { post: { method: string; pathname: string } }>(
  handlers: T,
): T {
  const route = handlers as unknown as CartRoute;
  const post = route.post;
  const wrapped = async (context: CartRouteContext) => {
    const country = context.storefrontClient.requestContext.i18n.country;
    const cartId = getCartId(context.request);
    const buyerCountryRequest = isBuyerCountryRequest(await readJson(context.request));
    if (cartId && isSupportedCountry(country)) {
      const current = await route.get(context);
      if (current.type === "json" && cartBuyerCountry(current.data.cart) !== country) {
        await updateCartBuyerCountry(context.storefrontClient, cartId, country);
        if (buyerCountryRequest) return route.get(context);
      } else if (buyerCountryRequest) {
        return current;
      }
    }
    if (buyerCountryRequest) return route.get(context);
    const result = await post(context);
    return addDesignerFreeShipping(context, post, result);
  };
  Object.defineProperties(wrapped, {
    method: { value: post.method },
    pathname: { value: post.pathname },
  });
  route.post = wrapped as CartRoute["post"];
  return handlers;
}

export const cartHandlers = withBuyerCountry(
  createCartServerHandlers({ fragment: CART_FRAGMENT, rateLimitHandling: "response" }),
);

export function createCustomerCartHandlers(
  customerSession: Awaited<ReturnType<typeof getHydrogenCustomerSession>>,
) {
  return withBuyerCountry(
    createCartServerHandlers({
      customerSession,
      fragment: CART_FRAGMENT,
      rateLimitHandling: "response",
    }),
  );
}
