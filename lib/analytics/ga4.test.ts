import assert from "node:assert/strict";
import test from "node:test";

import { checkoutUrlWithMetaConsent, withMetaConsentAttribute } from "@/lib/meta";

import {
  ga4PurchaseEligibility,
  ga4PurchasePayload,
  ga4SignalsFromAdmin,
  isShopAppLanding,
  notifyGa4Purchase,
  type Ga4OrderLookup,
} from "./ga4-server";
import {
  checkoutUrlWithGaAttributes,
  gaClientId,
  gaSessionCookieName,
  gaSessionId,
  readGaCheckoutIds,
} from "./index";

function shopPayOrder(overrides: Record<string, unknown> = {}) {
  return {
    currency: "USD",
    current_subtotal_price: "58.48",
    current_total_price: "67.98",
    current_total_tax: "4.50",
    id: 1009,
    landing_site: "https://shop.app/checkout/cn/hWN3abc?locale=en",
    line_items: [
      {
        name: "Tafakkar Tee - M",
        price: "33.99",
        product_id: 9389786923230,
        quantity: 2,
        sku: "TAF-M",
        title: "Tafakkar Tee",
        variant_id: 49263074410718,
      },
    ],
    name: "#A-1009",
    note_attributes: [
      { name: "_ga_cid", value: "1234567890.1690000000" },
      { name: "_ga_sid", value: "1690001111" },
    ],
    total_shipping_price_set: {
      shop_money: { amount: "5.00", currency_code: "USD" },
    },
    ...overrides,
  };
}

test("ga cookies become a client id and a session id", () => {
  assert.equal(gaSessionCookieName(), "_ga_6DT5S4QRGT");
  assert.equal(gaClientId("GA1.1.1234567890.1690000000"), "1234567890.1690000000");
  assert.equal(gaClientId("GA1.2.555.666"), "555.666");
  assert.equal(gaClientId("1234567890.1690000000"), "1234567890.1690000000");
  assert.equal(gaClientId("GA1.1.not-a-client"), null);
  assert.equal(gaSessionId("GS1.1.1690001111.4.1.1690002222.0.0.0"), "1690001111");
  assert.equal(gaSessionId("GS2.1.s1747132561$o1$g0$t1747132655$j0$l0$h0"), "1747132561");
  assert.equal(gaSessionId("GS2.1.o2$g1$s1747132561$t1747132655$j0$l0$h0"), "1747132561");
  assert.equal(gaSessionId("1690001111"), "1690001111");
  assert.equal(gaSessionId("GS2.1.o1$g0"), null);

  const gs1 = readGaCheckoutIds(
    "_ga=GA1.2.555.666; _ga_6DT5S4QRGT=GS1.1.1690001111.4.1.1690002222.0.0.0",
  );
  assert.deepEqual(gs1, { clientId: "555.666", sessionId: "1690001111" });

  const encoded = encodeURIComponent("GS2.1.s1747132561$o1$g0$t1747132655$j0$l0$h0");
  const gs2 = readGaCheckoutIds(`_ga=GA1.1.1234567890.1690000000; _ga_6DT5S4QRGT=${encoded}`);
  assert.deepEqual(gs2, { clientId: "1234567890.1690000000", sessionId: "1747132561" });
  assert.deepEqual(readGaCheckoutIds(null), { clientId: null, sessionId: null });

  assert.equal(
    checkoutUrlWithGaAttributes("/cart/555:1?payment=shop_pay", gs1),
    "/cart/555:1?payment=shop_pay&attributes%5B_ga_cid%5D=555.666&attributes%5B_ga_sid%5D=1690001111",
  );
  assert.equal(
    checkoutUrlWithMetaConsent("/cart/555:1?payment=shop_pay", "granted", gs1),
    "/cart/555:1?payment=shop_pay&attributes%5B_meta_consent%5D=granted&attributes%5B_ga_cid%5D=555.666&attributes%5B_ga_sid%5D=1690001111",
  );
  assert.deepEqual(withMetaConsentAttribute([{ key: "gift", value: "yes" }], "granted", gs1), [
    { key: "gift", value: "yes" },
    { key: "_meta_consent", value: "granted" },
    { key: "_ga_cid", value: "555.666" },
    { key: "_ga_sid", value: "1690001111" },
  ]);
});

test("shop.app landing gate", () => {
  assert.equal(isShopAppLanding("https://shop.app/checkout/cn/hWN3abc"), true);
  assert.equal(isShopAppLanding("https://SHOP.APP/pay/checkout"), true);
  assert.equal(isShopAppLanding("shop.app/checkout/123"), true);
  assert.equal(isShopAppLanding("//shop.app/checkout"), true);
  assert.equal(isShopAppLanding("https://shirtat.co/products/tafakkar-t-shirt"), false);
  assert.equal(isShopAppLanding("https://checkout.shopify.com/shirtat"), false);
  assert.equal(isShopAppLanding("https://notshop.app/checkout"), false);
  assert.equal(isShopAppLanding("https://shop.app.evil.example/checkout"), false);
  assert.equal(isShopAppLanding("https://www.shop.app/checkout"), false);
  assert.equal(isShopAppLanding(""), false);
  assert.equal(isShopAppLanding(null), false);
});

test("purchase payload uses the order name, totals, and Shopify item id", () => {
  assert.deepEqual(ga4PurchasePayload(shopPayOrder()), {
    client_id: "1234567890.1690000000",
    events: [
      {
        name: "purchase",
        params: {
          currency: "USD",
          items: [
            {
              item_id: "shopify_ZZ_9389786923230_49263074410718",
              item_name: "Tafakkar Tee - M",
              price: 33.99,
              quantity: 2,
            },
          ],
          session_id: 1690001111,
          shipping: 5,
          tax: 4.5,
          transaction_id: "A-1009",
          value: 58.48,
        },
      },
    ],
  });
  const skuOnly = ga4PurchasePayload(
    shopPayOrder({
      line_items: [
        {
          name: "Tafakkar Tee - M",
          price: "33.99",
          quantity: 2,
          sku: "TAF-M",
          title: "Tafakkar Tee",
        },
      ],
    }),
  );
  assert.equal(skuOnly?.events[0]?.params.items[0]?.item_id, "TAF-M");
  const prefixed = ga4PurchasePayload(
    shopPayOrder({ note_attributes: [{ name: "_ga_cid", value: "GA1.1.9.8" }] }),
  );
  assert.equal(prefixed?.client_id, "9.8");
  assert.equal(prefixed?.events[0]?.params.session_id, undefined);
  const synthetic = ga4PurchasePayload(shopPayOrder({ note_attributes: [] }));
  assert.equal(synthetic?.client_id, "0.1009");
  assert.equal(synthetic?.events[0]?.params.transaction_id, "A-1009");
  const stale = ga4PurchasePayload(
    shopPayOrder({
      id: 7952418734302,
      name: "#A-1016",
      note_attributes: [{ key: "_ga_cid", value: "  GA1.1.111111111.1600000000  " }],
    }),
  );
  assert.equal(stale?.client_id, "111111111.1600000000");
  assert.equal(stale?.events[0]?.params.transaction_id, "A-1016");
  assert.notEqual(stale?.events[0]?.params.transaction_id, "7952418734302");
  assert.notEqual(stale?.events[0]?.params.transaction_id, "#A-1016");
  const invalidClient = ga4PurchasePayload(
    shopPayOrder({ note_attributes: [{ name: "_ga_cid", value: "expired-client" }] }),
  );
  assert.equal(invalidClient?.client_id, "0.1009");
  assert.equal("session_id" in (synthetic?.events[0]?.params ?? {}), false);
  const shipped = ga4PurchasePayload(
    shopPayOrder({
      shipping_lines: [{ discounted_price: "6.50", price: "8.00" }],
      total_shipping_price_set: undefined,
    }),
  );
  assert.equal(shipped?.events[0]?.params.shipping, 6.5);
  assert.equal(shipped?.events[0]?.params.value, 58.48);
  const discounted = ga4PurchasePayload(
    shopPayOrder({ current_subtotal_price: "50.00", current_total_price: "59.50" }),
  );
  assert.equal(discounted?.events[0]?.params.value, 50);
  const derived = ga4PurchasePayload(
    shopPayOrder({ current_subtotal_price: undefined, subtotal_price: undefined }),
  );
  assert.equal(derived?.events[0]?.params.value, 58.48);
});

const neverLookup: Ga4OrderLookup = async () => {
  throw new Error("lookup should not run");
};

const SHOP_APP_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Shop App/2.248.1/iOS/26.2.1/WebView (theme=light;fontScale=1;surface=checkout;locale=en)";

const SHOP_APP_ANDROID =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 Shop App/2.248.1/Android/14/WebView (theme=dark;surface=checkout;locale=en)";

test("a missing measurement protocol secret does not send", async () => {
  const previous = process.env.GA4_API_SECRET;
  const calls: Array<{ body: string; url: string }> = [];
  const warnings: string[] = [];
  const errors: string[] = [];
  const infos: string[] = [];
  const originalWarn = console.warn;
  const originalError = console.error;
  const originalInfo = console.info;
  console.warn = (message?: unknown) => {
    warnings.push(String(message));
  };
  console.error = (...parts: unknown[]) => {
    errors.push(parts.map(String).join(" "));
  };
  console.info = (message?: unknown) => {
    infos.push(String(message));
  };
  const fetchImpl: typeof fetch = async (input, init) => {
    calls.push({ body: String(init?.body ?? ""), url: String(input) });
    return new Response(null, { status: 204 });
  };
  try {
    process.env.GA4_API_SECRET = "test-secret";
    assert.equal(
      await notifyGa4Purchase(
        shopPayOrder({ landing_site: "https://shirtat.co/" }),
        fetchImpl,
        neverLookup,
      ),
      "skipped",
    );
    assert.equal(calls.length, 0);
    assert.equal(warnings.length, 0);
    assert.deepEqual(infos, ["[ga4] purchase skipped: online-store"]);

    delete process.env.GA4_API_SECRET;
    assert.equal(await notifyGa4Purchase(shopPayOrder(), fetchImpl, neverLookup), "unconfigured");
    assert.equal(calls.length, 0);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0] ?? "", /GA4_API_SECRET is unset/);
    assert.equal((warnings[0] ?? "").includes("test-secret"), false);

    process.env.GA4_API_SECRET = "test-secret";
    assert.equal(await notifyGa4Purchase(shopPayOrder(), fetchImpl, neverLookup), "sent");
    assert.equal(calls.length, 1);
    const endpoint = new URL(calls[0]?.url ?? "");
    assert.equal(
      endpoint.origin + endpoint.pathname,
      "https://www.google-analytics.com/mp/collect",
    );
    assert.equal(endpoint.searchParams.get("measurement_id"), "G-6DT5S4QRGT");
    assert.equal(endpoint.searchParams.get("api_secret"), "test-secret");
    assert.deepEqual(JSON.parse(calls[0]?.body ?? ""), ga4PurchasePayload(shopPayOrder()));

    const failing: typeof fetch = async () => {
      throw new Error("https://www.google-analytics.com/mp/collect?api_secret=test-secret");
    };
    assert.equal(await notifyGa4Purchase(shopPayOrder(), failing, neverLookup), "failed");
    assert.equal(
      errors.some((line) => line.includes("test-secret") || line.includes("api_secret")),
      false,
    );
    assert.equal(
      infos.some((line) => line.includes("sent: shop-app-url")),
      true,
    );
    assert.equal(
      infos.some((line) => line.includes("1234567890.1690000000")),
      false,
    );
  } finally {
    console.warn = originalWarn;
    console.error = originalError;
    console.info = originalInfo;
    if (previous === undefined) delete process.env.GA4_API_SECRET;
    else process.env.GA4_API_SECRET = previous;
  }
});

test("shop pay and shop app checkouts send, and an online store card order does not", async () => {
  const previous = process.env.GA4_API_SECRET;
  const sent: string[] = [];
  const infos: string[] = [];
  const originalInfo = console.info;
  console.info = (message?: unknown) => {
    infos.push(String(message));
  };
  const fetchImpl: typeof fetch = async (_input, init) => {
    sent.push(String(init?.body ?? ""));
    return new Response(null, { status: 204 });
  };
  const shopPayWallet = {
    gateway: "shopify_payments",
    kind: "sale",
    payment_details: { credit_card_wallet: "shopify_pay" },
    status: "success",
  };
  try {
    process.env.GA4_API_SECRET = "test-secret";
    assert.deepEqual(
      ga4PurchaseEligibility(shopPayOrder({ landing_site: null, transactions: [shopPayWallet] })),
      {
        reason: "shop-pay-landing",
        send: true,
      },
    );
    assert.equal(
      await notifyGa4Purchase(
        shopPayOrder({
          client_details: { user_agent: "Mozilla/5.0 Safari/605.1.15" },
          landing_site: null,
          transactions: [shopPayWallet],
        }),
        fetchImpl,
        neverLookup,
      ),
      "sent",
    );

    assert.deepEqual(
      ga4PurchaseEligibility(
        shopPayOrder({
          landing_site: "/cart/c/hWN3abc",
          transactions: [{ paymentDetails: { wallet: "SHOPIFY_PAY" }, status: "SUCCESS" }],
        }),
      ),
      { reason: "shop-pay-landing", send: true },
    );
    assert.equal(
      await notifyGa4Purchase(
        shopPayOrder({ landing_site: "/cart/c/hWN3abc?payment=shop_pay" }),
        fetchImpl,
        neverLookup,
      ),
      "sent",
    );

    assert.equal(ga4PurchaseEligibility(shopPayOrder()).reason, "shop-app-url");
    assert.equal(await notifyGa4Purchase(shopPayOrder(), fetchImpl, neverLookup), "sent");

    const webview = shopPayOrder({
      client_details: { user_agent: SHOP_APP_IOS },
      landing_site: "/cart/c/hWN3abc",
      note_attributes: [],
      transactions: [{ gateway: "shopify_payments", kind: "sale", status: "success" }],
    });
    assert.equal(ga4PurchaseEligibility(webview).reason, "shop-app-webview");
    assert.equal(await notifyGa4Purchase(webview, fetchImpl, neverLookup), "sent");
    assert.equal(
      ga4PurchaseEligibility(
        shopPayOrder({
          client_details: { user_agent: SHOP_APP_ANDROID },
          landing_site: "https://shirtat.co/products/tafakkar-t-shirt",
        }),
      ).reason,
      "shop-app-webview",
    );
    assert.equal(
      ga4PurchaseEligibility(
        shopPayOrder({
          browser_info: "Shop App iOS WebView",
          landing_site: null,
          transactions: [],
        }),
      ).reason,
      "shop-app-webview",
    );
    assert.equal(
      ga4PurchaseEligibility(
        shopPayOrder({
          landing_site: "/cart/c/hWN3abc?surface=checkout",
          transactions: [],
        }),
      ).reason,
      "surface-checkout",
    );

    const onlineStore = shopPayOrder({
      client_details: {
        user_agent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15",
      },
      landing_site: "https://shirtat.co/products/tafakkar-t-shirt",
      payment_gateway_names: ["shopify_payments"],
      transactions: [
        {
          gateway: "shopify_payments",
          kind: "sale",
          payment_details: { credit_card_company: "Visa", credit_card_wallet: null },
          status: "success",
        },
      ],
    });
    assert.deepEqual(ga4PurchaseEligibility(onlineStore), { reason: "online-store", send: false });
    assert.equal(await notifyGa4Purchase(onlineStore, fetchImpl, neverLookup), "skipped");

    const journey = shopPayOrder({
      customerJourneySummary: {
        firstVisit: { landingPage: "https://shop.app/checkout/67824746718/cn/example/en/shoppay" },
        lastVisit: { landingPage: "https://checkout.shirtat.co/products/ya-kulla-t-shirt" },
      },
      landing_site: null,
      transactions: [],
    });
    assert.equal(ga4PurchaseEligibility(journey).reason, "customer-journey");

    assert.equal(sent.length, 4);
    for (const body of sent) {
      const payload = JSON.parse(body) as { events: Array<{ params: { transaction_id: string } }> };
      assert.equal(payload.events[0]?.params.transaction_id, "A-1009");
    }
    const logged = infos.join("\n");
    assert.equal(logged.includes("hWN3abc"), false);
    assert.equal(logged.includes("Mozilla"), false);
    assert.equal(logged.includes("test-secret"), false);
    assert.match(logged, /purchase sent: shop-pay-landing/);
    assert.match(logged, /purchase sent: shop-app-url/);
    assert.match(logged, /purchase sent: shop-app-webview/);
    assert.match(logged, /purchase skipped: online-store/);
  } finally {
    console.info = originalInfo;
    if (previous === undefined) delete process.env.GA4_API_SECRET;
    else process.env.GA4_API_SECRET = previous;
  }
});

test("a null landing without shop signals looks up the order and does not send a storefront card", async () => {
  const previous = process.env.GA4_API_SECRET;
  const calls: string[] = [];
  const infos: string[] = [];
  const originalInfo = console.info;
  console.info = (message?: unknown) => {
    infos.push(String(message));
  };
  const fetchImpl: typeof fetch = async (_input, init) => {
    calls.push(String(init?.body ?? ""));
    return new Response(null, { status: 204 });
  };
  const lookups: unknown[] = [];
  const lookup: Ga4OrderLookup = async (order) => {
    lookups.push(order);
    return { journeyLandings: [], shopPay: false, status: "ok" };
  };
  try {
    process.env.GA4_API_SECRET = "test-secret";
    const order = shopPayOrder({
      client_details: { user_agent: "Mozilla/5.0 Safari/605.1.15" },
      landing_site: null,
    });
    assert.equal(ga4PurchaseEligibility(order).reason, "needs-lookup");
    assert.equal(await notifyGa4Purchase(order, fetchImpl, lookup), "skipped");
    assert.equal(lookups.length, 1);
    assert.equal(calls.length, 0);
    assert.deepEqual(infos, ["[ga4] purchase skipped: not-eligible"]);

    const shopPayLookup: Ga4OrderLookup = async () => ({
      journeyLandings: ["https://shop.app/checkout/67824746718/cn/example/en/shoppay"],
      shopPay: true,
      status: "ok",
    });
    assert.equal(
      await notifyGa4Purchase(
        shopPayOrder({ landing_site: "/cart/c/hWN3abc" }),
        fetchImpl,
        shopPayLookup,
      ),
      "sent",
    );
    assert.equal(calls.length, 1);
    assert.equal(JSON.parse(calls[0] ?? "").events[0].params.transaction_id, "A-1009");

    const unavailable: Ga4OrderLookup = async () => ({ status: "unavailable" });
    const errors: string[] = [];
    const originalError = console.error;
    console.error = (...parts: unknown[]) => {
      errors.push(parts.map(String).join(" "));
    };
    try {
      assert.equal(
        await notifyGa4Purchase(shopPayOrder({ landing_site: null }), fetchImpl, unavailable),
        "failed",
      );
    } finally {
      console.error = originalError;
    }
    assert.equal(calls.length, 1);
    assert.deepEqual(errors, ["[ga4] purchase lookup"]);
  } finally {
    console.info = originalInfo;
    if (previous === undefined) delete process.env.GA4_API_SECRET;
    else process.env.GA4_API_SECRET = previous;
  }
});

test("admin order signals read a shop.app visit and a Shop Pay wallet", () => {
  assert.deepEqual(
    ga4SignalsFromAdmin({
      order: {
        customerJourneySummary: {
          firstVisit: { landingPage: "https://shop.app/checkout/1/shoppay" },
          lastVisit: { landingPage: "https://checkout.shirtat.co/" },
          moments: {
            nodes: [{ landingPage: "https://shop.app/checkout/1/en/shoppay" }],
          },
        },
        transactions: [
          {
            kind: "SALE",
            paymentDetails: { __typename: "CardPaymentDetails", wallet: "SHOPIFY_PAY" },
            status: "SUCCESS",
          },
        ],
      },
    }),
    {
      journeyLandings: [
        "https://shop.app/checkout/1/shoppay",
        "https://checkout.shirtat.co/",
        "https://shop.app/checkout/1/en/shoppay",
      ],
      shopPay: true,
    },
  );
  assert.deepEqual(
    ga4SignalsFromAdmin({
      order: {
        customerJourneySummary: { moments: { nodes: [] } },
        transactions: [
          {
            kind: "SALE",
            paymentDetails: { __typename: "ShopPayInstallmentsPaymentDetails" },
            status: "SUCCESS",
          },
        ],
      },
    })?.shopPay,
    true,
  );
  assert.equal(ga4SignalsFromAdmin({ order: null })?.shopPay, false);
});
