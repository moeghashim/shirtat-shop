import { handleShopifyRoutes, type ShopifyRequestContext } from "@shopify/hydrogen";
import {
  createCustomerAccountServerHandlers,
  CUSTOMER_ACCOUNT_AUTHORIZE_PATH,
  CUSTOMER_ACCOUNT_LOGIN_PATH,
  CUSTOMER_ACCOUNT_LOGOUT_PATH,
  CUSTOMER_ACCOUNT_REFRESH_PATH,
} from "@shopify/hydrogen/customer-account";
import { NextResponse, type NextRequest } from "next/server";

import {
  createCustomerRequestContext,
  createCustomerSessionManager,
  forwardCustomerRefreshAttempt,
  getCustomerRequestOrigin,
  getHydrogenCustomerSession,
} from "@/lib/auth/request";
import { cartHandlers, createCustomerCartHandlers } from "@/lib/cart/request";
import { getRefinedCollectionPath, isRefinedCollectionPath } from "@/lib/collections";
import {
  canonicalPublicPath,
  commerceForProxy,
  commerceRouteSegment,
  COUNTRY_COOKIE,
  COUNTRY_HEADER,
  LANGUAGE_HEADER,
} from "@/lib/commerce";
import { shopConfig } from "@/lib/config";
import { getRefinedDesignerPath, isRefinedDesignerPath } from "@/lib/designers";
import { isUnlocalizedPath, stripLocale } from "@/lib/i18n";
import { indexNowKeyBody } from "@/lib/indexnow";
import { MARKDOWN_LOCALE_HEADER, resolveMarkdownRequest } from "@/lib/markdown/representation";
import { predictiveSearchHandlers } from "@/lib/search/request";
import { unindexedHostRedirect } from "@/lib/seo";
import { SHOPIFY_ROUTE_TEMPLATES } from "@/lib/shopify/routing";
import { createRequestStorefrontClient } from "@/lib/shopify/storefront/server";

const AUTH_PATHS = new Set<string>([
  CUSTOMER_ACCOUNT_AUTHORIZE_PATH,
  CUSTOMER_ACCOUNT_LOGIN_PATH,
  CUSTOMER_ACCOUNT_LOGOUT_PATH,
  CUSTOMER_ACCOUNT_REFRESH_PATH,
]);

const NON_PAGE_PREFIXES = [
  "/api",
  "/md",
  "/agent",
  "/sitemap",
  "/eve",
  "/_eve_internal",
  "/_next",
  "/_vercel",
  "/.well-known",
  "/__shopify",
];

function isLocalizablePagePath(pathname: string): boolean {
  if (NON_PAGE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return false;
  return !/\.[a-zA-Z0-9]+$/.test(pathname);
}

function requestHost(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    request.nextUrl.host
  );
}

export async function proxy(request: NextRequest): Promise<Response> {
  const pathname = request.nextUrl.pathname;
  const keyBody = indexNowKeyBody(pathname);
  if (keyBody) {
    return new Response(keyBody, {
      headers: {
        "Cache-Control": "public, max-age=3600",
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  const hostRedirect = unindexedHostRedirect(
    requestHost(request),
    pathname,
    request.nextUrl.search,
  );
  if (hostRedirect) {
    const response = NextResponse.redirect(hostRedirect, 301);
    response.headers.set("Link", `<${hostRedirect}>; rel="canonical"`);
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }
  const canonical = canonicalPublicPath(pathname);
  // Hydrogen turns ?variant= into a 302 toward ?Size=&Color=. Keep one clean product URL.
  if (
    request.nextUrl.searchParams.has("variant") &&
    /^\/(?:(?:ar|en)(?:\.[a-z]{2})?\/)?products\/[^/]+\/?$/.test(pathname)
  ) {
    const cleanPath = (canonical ?? pathname).replace(/\/$/, "") || pathname;
    return NextResponse.redirect(new URL(cleanPath, request.url), 308);
  }
  const pageRoute = isLocalizablePagePath(pathname);
  const commerce = commerceForProxy({
    cookie: request.cookies.get(COUNTRY_COOKIE)?.value ?? null,
    geo: request.headers.get("x-vercel-ip-country"),
    page: pageRoute,
    pathname,
    referer: request.headers.get("referer"),
  });
  if (canonical) {
    const target = new URL(`${canonical}${request.nextUrl.search}`, request.url);
    return NextResponse.redirect(target, 308);
  }
  const requestContext = createCustomerRequestContext(request, commerce);
  const isAuthPath = shopConfig.auth.isEnabled && AUTH_PATHS.has(pathname);
  const customerSession =
    isAuthPath || (shopConfig.auth.isEnabled && pathname === "/api/cart")
      ? await getHydrogenCustomerSession()
      : undefined;

  const routeOptions = {
    rateLimitHandling: "response" as const,
    request,
    requestContext,
    routeTemplates: SHOPIFY_ROUTE_TEMPLATES,
    storefrontClient: createRequestStorefrontClient(requestContext),
  };
  const shopifyRoute = customerSession
    ? handleShopifyRoutes({
        ...routeOptions,
        handlers: customerHandlers(customerSession, isAuthPath),
        sessionManager: createCustomerSessionManager(request),
      })
    : handleShopifyRoutes({ ...routeOptions, handlers: [cartHandlers, predictiveSearchHandlers] });
  if (shopifyRoute) return shopifyRoute;

  // English is unprefixed (internally /en). A non-US market is /en.ae or /ar.ae so each currency is its own cache entry.
  const language = pageRoute && /^\/ar(?:\/|$)/.test(pathname) ? "ar" : "en";
  const segment = commerceRouteSegment(language, commerce.country);
  const basePath = stripLocale(pathname);
  if (pageRoute && language === "ar" && isUnlocalizedPath(basePath)) {
    const target = new URL(`${basePath}${request.nextUrl.search}`, request.url);
    return NextResponse.redirect(target, 308);
  }
  if (isRefinedCollectionPath(basePath) || isRefinedDesignerPath(basePath)) {
    return new Response("Not Found", { status: 404 });
  }

  const markdown = resolveMarkdownRequest(request);
  if (markdown?.type === "redirect") {
    const target = new URL(`${markdown.location}${request.nextUrl.search}`, request.url);
    return NextResponse.redirect(target, 308);
  }

  const headers = requestContext.getForwardedRequestHeaders();
  headers.delete(MARKDOWN_LOCALE_HEADER);
  headers.set(COUNTRY_HEADER, commerce.country);
  headers.set(LANGUAGE_HEADER, commerce.language);
  if (markdown?.type === "rewrite") headers.set(MARKDOWN_LOCALE_HEADER, markdown.locale);
  const refinedPath = pageRoute
    ? (getRefinedCollectionPath(basePath, request.nextUrl.search) ??
      getRefinedDesignerPath(basePath, request.nextUrl.search))
    : null;
  const localizedPath = pageRoute ? `/${segment}${basePath === "/" ? "" : basePath}` : null;
  const rewritePath =
    (markdown?.type === "rewrite" ? markdown.pathname : null) ??
    (refinedPath ? `/${segment}${refinedPath}` : localizedPath);
  const response = rewritePath
    ? NextResponse.rewrite(new URL(`${rewritePath}${request.nextUrl.search}`, request.url), {
        request: { headers },
      })
    : NextResponse.next({
        request: { headers: forwardCustomerRefreshAttempt(request.nextUrl, headers) },
      });
  applyProxyResponseHeaders(requestContext, response.headers);
  return response;
}

// Next.js drops a route handler's Link header whenever the proxy sets Link, so keep Hydrogen's UCP Link off pass-through responses.
function applyProxyResponseHeaders(
  requestContext: Pick<ShopifyRequestContext, "applyResponseHeaders">,
  headers: Headers,
) {
  const link = headers.get("link");
  requestContext.applyResponseHeaders(headers);
  if (link === null) headers.delete("link");
  else headers.set("link", link);
}

function customerHandlers(
  customerSession: Awaited<ReturnType<typeof getHydrogenCustomerSession>>,
  isAuthPath: boolean,
) {
  const cart = createCustomerCartHandlers(customerSession);
  if (!isAuthPath) return [cart, predictiveSearchHandlers];

  const auth = createCustomerAccountServerHandlers({
    cartServerHandlers: cart,
    customerSession,
    defaultPostLoginRedirectPathname: "/account",
    loginFailedRedirectPath: "/account/sign-in-failed",
    origin: getCustomerRequestOrigin,
    postLogoutRedirectUri: "/",
  });
  return [auth, cart, predictiveSearchHandlers];
}

export const config = {
  matcher: [
    // Only named static and metadata files skip the proxy: Shopify's dotted routes and `.md` mirrors must still match.
    "/((?!_next/static|_next/image|_next/data|_vercel|eve(?:/|$)|_eve_internal(?:/|$)|agent/ucp-profile\\.json$|apple-icon\\.png$|favicon\\.ico$|icon\\.svg$|icons/|llms(?:-full)?\\.txt$|manifest\\.webmanifest$|og-default\\.png$|og/|hero/|design/|logos/|10claws-logo\\.svg$|grokbot-icon\\.png$|shirtat-logo(?:-mark)?\\.svg$|favicon-(?:16x16|32x32)\\.png$|favicon\\.svg$|android-chrome-(?:192x192|512x512)\\.png$|apple-touch-icon\\.png$|site\\.webmanifest$|robots\\.txt$|sitemap\\.xml$|sitemap/).*)",
  ],
};
