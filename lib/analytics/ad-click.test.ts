import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";

import {
  AD_CLICK_COOKIE,
  AD_CLICK_MAX_AGE_SECONDS,
  ATTRIBUTION_COOKIE,
  GA_MEASUREMENT_ID,
  GCL_AW_COOKIE,
  GOOGLE_ADS_ID,
  adClickCaptureScript,
  adClickCookieDomain,
  adClickStorageAllowed,
  adClicksFromSearch,
  cartAttributesEqual,
  decorateCheckoutUrl,
  explicitTrackingDenial,
  googleTagConfigScript,
  googleTagScriptSrc,
  landingFromCookie,
  landingHasAdClick,
  readAdClicks,
  serializeAdClicks,
  withLandingAttributes,
  type AdClickIds,
} from "@/lib/analytics";

const NINETY_DAYS = 90 * 24 * 60 * 60;

function clicks(partial: Partial<AdClickIds> = {}): AdClickIds {
  return {
    gbraid: partial.gbraid ?? null,
    gclid: partial.gclid ?? null,
    gl: partial.gl ?? null,
    wbraid: partial.wbraid ?? null,
  };
}

test("click ids from the landing query are stored for ninety days", () => {
  assert.equal(AD_CLICK_MAX_AGE_SECONDS, NINETY_DAYS);
  assert.equal(landingHasAdClick("?gclid=TEST123"), true);
  assert.equal(landingHasAdClick("?gbraid=BR1"), true);
  assert.equal(landingHasAdClick("?wbraid=WB1"), true);
  assert.equal(landingHasAdClick("?_gl=1*abc"), false);
  assert.equal(landingHasAdClick("?utm_source=google"), false);
  assert.deepEqual(
    adClicksFromSearch("?gclid=TEST123&gbraid=BR1&wbraid=WB1&_gl=1*abc*_gcl_aw*QQ"),
    {
      gbraid: "BR1",
      gclid: "TEST123",
      gl: "1*abc*_gcl_aw*QQ",
      wbraid: "WB1",
    },
  );
  assert.equal(adClicksFromSearch("?gclid=TE%20ST").gclid, null);
  assert.equal(adClicksFromSearch("?gclid=TEST123;evil=1").gclid, null);

  const stored = serializeAdClicks(clicks({ gclid: "TEST123", gl: "1*abc" }));
  assert.ok(stored);
  const header = `${AD_CLICK_COOKIE}=${encodeURIComponent(stored)}`;
  assert.deepEqual(readAdClicks(header), clicks({ gclid: "TEST123", gl: "1*abc" }));
  assert.deepEqual(readAdClicks(null), clicks());

  assert.equal(adClickCookieDomain("shirtat.co"), ".shirtat.co");
  assert.equal(adClickCookieDomain("www.shirtat.co"), ".shirtat.co");
  assert.equal(adClickCookieDomain("checkout.shirtat.co"), ".shirtat.co");
  assert.equal(adClickCookieDomain("localhost"), null);
  assert.equal(adClickCookieDomain("shirtat-shop-abc.vercel.app"), null);
  assert.equal(adClickCookieDomain("notshirtat.co"), null);
  assert.equal(adClickCookieDomain("shirtat.co.evil.example"), null);
});

test("explicit denial blocks click-id storage and an unknown visitor does not", () => {
  assert.equal(adClickStorageAllowed({}), true);
  assert.equal(
    adClickStorageAllowed({
      analyticsAllowed: null,
      marketingAllowed: null,
      saleOfDataAllowed: null,
    }),
    true,
  );
  assert.equal(adClickStorageAllowed({ globalPrivacyControl: true }), false);
  assert.equal(adClickStorageAllowed({ marketingAllowed: false }), false);
  assert.equal(adClickStorageAllowed({ analyticsAllowed: false }), false);
  assert.equal(adClickStorageAllowed({ saleOfDataAllowed: false }), false);
  const declined = `_tracking_consent=${encodeURIComponent(
    JSON.stringify({ con: { CMP: { a: "1", m: "0", p: "1", s: "1" } } }),
  )}`;
  assert.equal(explicitTrackingDenial(declined), true);
  assert.equal(adClickStorageAllowed({ trackingConsentCookie: declined }), false);
  const granted = `_tracking_consent=${encodeURIComponent(
    JSON.stringify({ con: { CMP: { a: "1", m: "1", s: "1" } } }),
  )}`;
  assert.equal(adClickStorageAllowed({ trackingConsentCookie: granted }), true);
});

test("checkout urls keep their query and gain the click id", () => {
  const ga = { clientId: "555.666", sessionId: "1690001111" };
  const ids = clicks({ gbraid: "BR1", gclid: "TEST123", gl: "stored-gl", wbraid: "WB1" });
  const shopPay = decorateCheckoutUrl("/cart/555:1?payment=shop_pay&source=hydrogen", {
    clicks: ids,
    ga,
    gl: "1*live",
  });
  const shopPayUrl = new URL(shopPay, "https://shirtat.co");
  assert.equal(shopPayUrl.pathname, "/cart/555:1");
  assert.equal(shopPayUrl.searchParams.get("payment"), "shop_pay");
  assert.equal(shopPayUrl.searchParams.get("source"), "hydrogen");
  assert.equal(shopPayUrl.searchParams.get("gclid"), "TEST123");
  assert.equal(shopPayUrl.searchParams.get("gbraid"), "BR1");
  assert.equal(shopPayUrl.searchParams.get("wbraid"), "WB1");
  assert.equal(shopPayUrl.searchParams.get("_gl"), "1*live");
  assert.equal(shopPayUrl.searchParams.get("attributes[_ga_cid]"), "555.666");
  assert.equal(shopPayUrl.searchParams.get("attributes[_ga_sid]"), "1690001111");
  assert.equal(shopPayUrl.searchParams.has("attributes[gclid]"), false);
  assert.equal(shopPayUrl.searchParams.get("attributes[_gclid]"), "TEST123");
  assert.equal(shopPayUrl.searchParams.get("attributes[_gbraid]"), "BR1");
  assert.equal(shopPayUrl.searchParams.get("attributes[_wbraid]"), "WB1");

  const shopApp = decorateCheckoutUrl("https://shop.app/pay/checkout?token=abc&payment=shop_pay", {
    clicks: clicks({ gclid: "TEST123" }),
  });
  const shopAppUrl = new URL(shopApp);
  assert.equal(shopAppUrl.origin, "https://shop.app");
  assert.equal(shopAppUrl.pathname, "/pay/checkout");
  assert.equal(shopAppUrl.searchParams.get("token"), "abc");
  assert.equal(shopAppUrl.searchParams.get("payment"), "shop_pay");
  assert.equal(shopAppUrl.searchParams.get("gclid"), "TEST123");

  const checkout = decorateCheckoutUrl("https://checkout.shirtat.co/cart/c/hWN3?key=abc#review", {
    clicks: clicks({ gclid: "TEST123" }),
  });
  const checkoutUrl = new URL(checkout);
  assert.equal(checkoutUrl.hostname, "checkout.shirtat.co");
  assert.equal(checkoutUrl.searchParams.get("key"), "abc");
  assert.equal(checkoutUrl.searchParams.get("gclid"), "TEST123");
  assert.equal(checkoutUrl.hash, "#review");

  const replaced = new URL(
    decorateCheckoutUrl("/cart/555:1?payment=shop_pay&gclid=OLD", {
      clicks: clicks({ gclid: "TEST123" }),
    }),
    "https://shirtat.co",
  );
  assert.equal(replaced.searchParams.get("gclid"), "TEST123");
  assert.equal(replaced.searchParams.get("payment"), "shop_pay");

  const kept = decorateCheckoutUrl("/cart/555:1?payment=shop_pay&gclid=KEEP", {
    clicks: clicks(),
  });
  assert.equal(new URL(kept, "https://shirtat.co").searchParams.get("gclid"), "KEEP");
  assert.equal(
    decorateCheckoutUrl("/cart/555:1?payment=shop_pay", { clicks: clicks({ gclid: "TE ST" }) }),
    "/cart/555:1?payment=shop_pay",
  );
  assert.equal(
    decorateCheckoutUrl("http://[", { clicks: clicks({ gclid: "TEST123" }) }),
    "http://[",
  );
});

test("the capture script stores the landing click and does not load a second Google tag", () => {
  const source = adClickCaptureScript();
  assert.equal(source.includes("AW-"), false);
  assert.equal(source.includes("GTM-"), false);
  assert.equal(source.includes("fetch("), false);
  assert.equal(source.includes("googletagmanager"), false);
  assert.equal(source.includes("gtag"), false);
  assert.match(source, /SameSite=Lax/);
  assert.match(source, /Max-Age=/);
  assert.equal(source.includes(String(NINETY_DAYS)), true);

  const eager = runCapture({
    hostname: "shirtat.co",
    protocol: "https:",
    search: "?utm_source=google&gclid=TEST123&gbraid=BR1&wbraid=WB1&_gl=1*abc*_gcl_aw*QQ",
  });
  assert.equal(eager.scripts.length, 0);
  assert.equal(eager.configs.length, 0);
  const write = eager.writes.find((value) => value.includes("Max-Age=" + String(NINETY_DAYS)));
  assert.ok(write);
  assert.match(write, /Domain=\.shirtat\.co/);
  assert.match(write, /SameSite=Lax/);
  assert.match(write, /Secure/);
  assert.deepEqual(readAdClicks(eager.jar), {
    gbraid: "BR1",
    gclid: "TEST123",
    gl: "1*abc*_gcl_aw*QQ",
    wbraid: "WB1",
  });

  const organic = runCapture({ hostname: "shirtat.co", protocol: "https:", search: "" });
  assert.equal(organic.scripts.length, 0);
  assert.equal(organic.writes.length, 0);

  const glOnly = runCapture({
    hostname: "www.shirtat.co",
    protocol: "https:",
    search: "?_gl=1*only",
  });
  assert.equal(glOnly.scripts.length, 0);
  assert.equal(readAdClicks(glOnly.jar).gl, "1*only");
  assert.match(glOnly.writes[0] ?? "", /Domain=\.shirtat\.co/);

  const preview = runCapture({
    hostname: "shirtat-shop-abc.vercel.app",
    protocol: "https:",
    search: "?gclid=TEST123",
  });
  assert.equal(preview.scripts.length, 0);
  assert.equal((preview.writes[0] ?? "").includes("Domain="), false);
  assert.match(preview.writes[0] ?? "", /Secure/);
  assert.equal(readAdClicks(preview.jar).gclid, "TEST123");

  const local = runCapture({
    hostname: "localhost",
    protocol: "http:",
    search: "?gclid=TEST123",
  });
  assert.equal((local.writes[0] ?? "").includes("Domain="), false);
  assert.equal((local.writes[0] ?? "").includes("Secure"), false);

  const gpc = runCapture({
    cookie: `${AD_CLICK_COOKIE}=gclid%3DOLD`,
    gpc: true,
    hostname: "shirtat.co",
    protocol: "https:",
    search: "?gclid=TEST123",
  });
  assert.equal(gpc.scripts.length, 0);
  assert.match(gpc.writes[0] ?? "", /Max-Age=0/);
  assert.equal(readAdClicks(gpc.jar).gclid, null);

  const declined = `_tracking_consent=${encodeURIComponent(
    JSON.stringify({ con: { CMP: { a: "1", m: "0", s: "1" } } }),
  )}`;
  const optedOut = runCapture({
    cookie: declined,
    hostname: "shirtat.co",
    protocol: "https:",
    search: "?gclid=TEST123",
  });
  assert.equal(optedOut.scripts.length, 0);
  assert.equal(optedOut.writes.length, 0);

  const privacy = runCapture({
    hostname: "shirtat.co",
    marketingAllowed: false,
    protocol: "https:",
    search: "?wbraid=WB1",
  });
  assert.equal(privacy.scripts.length, 0);
  assert.equal(privacy.writes.length, 0);
});

test("the page configures GA4 once and Ads once", () => {
  const source = googleTagConfigScript();
  assert.equal(
    googleTagScriptSrc(),
    `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
  );
  assert.equal(googleTagScriptSrc().includes(GOOGLE_ADS_ID), false);
  assert.equal(source.split(`"config",${JSON.stringify(GA_MEASUREMENT_ID)}`).length - 1, 1);
  assert.equal(source.split(`"config",${JSON.stringify(GOOGLE_ADS_ID)}`).length - 1, 1);
  assert.equal(source.includes("conversion"), false);
  assert.equal(source.includes("purchase"), false);
  assert.equal(source.includes("gtag/js"), false);

  const configs = runConfig();
  assert.equal(configCount(configs, GA_MEASUREMENT_ID), 1);
  assert.equal(configCount(configs, GOOGLE_ADS_ID), 1);
  assert.equal(source.includes("cookie_domain"), true);
  assert.equal(source.includes('"domains":["shirtat.co","checkout.shirtat.co"]'), true);

  const shirtat = runConfig("shirtat.co");
  const gaConfig = shirtat.find((entry) => entry[0] === "config" && entry[1] === GA_MEASUREMENT_ID);
  const adsConfig = shirtat.find((entry) => entry[0] === "config" && entry[1] === GOOGLE_ADS_ID);
  assert.equal(
    (gaConfig?.[2] as { cookie_domain?: string; send_page_view?: boolean } | undefined)
      ?.cookie_domain,
    "shirtat.co",
  );
  assert.equal((adsConfig?.[2] as { send_page_view?: boolean } | undefined)?.send_page_view, false);
  assert.equal(source.includes("checkout.shirtat.co"), true);
  const preview = runConfig("shirtat-shop-abc.vercel.app");
  const previewConfig = preview.find(
    (entry) => entry[0] === "config" && entry[1] === GA_MEASUREMENT_ID,
  );
  assert.equal(
    (previewConfig?.[2] as { cookie_domain?: string } | undefined)?.cookie_domain,
    "auto",
  );
});

test("a landing stores last touch, first touch, and the Google click cookie", () => {
  const meta = runCapture({
    hostname: "shirtat.co",
    protocol: "https:",
    search:
      "?utm_source=meta&utm_medium=paid_social&utm_campaign=ya_kulla&utm_content=closeup&fbclid=IwAR0test",
  });
  const fbc = meta.writes.find((value) => value.startsWith("_fbc="));
  assert.ok(fbc);
  assert.match(fbc, /Domain=\.shirtat\.co/);
  assert.match(fbc, /^_fbc=fb\.1\.\d+\.IwAR0test;/);
  const first = landingFromCookie(meta.jar);
  assert.equal(first.last.utmSource, "meta");
  assert.equal(first.last.utmContent, "closeup");
  assert.equal(first.last.fbclid, "IwAR0test");
  assert.equal(first.first.utmSource, "meta");
  assert.equal(first.first.fbclid, "IwAR0test");
  assert.equal(first.fbc?.startsWith("fb.1."), true);
  assert.equal(
    meta.writes.some((value) => value.startsWith(`${GCL_AW_COOKIE}=`)),
    false,
  );

  const google = runCapture({
    cookie: meta.jar,
    hostname: "shirtat.co",
    protocol: "https:",
    search: "?gclid=TEST123&utm_source=google&utm_medium=cpc",
  });
  const gcl = google.writes.find((value) => value.startsWith(`${GCL_AW_COOKIE}=`));
  assert.ok(gcl);
  assert.match(gcl, /^_gcl_aw=GCL\.\d+\.TEST123;/);
  assert.match(gcl, /Domain=\.shirtat\.co/);
  assert.match(gcl, /SameSite=Lax/);
  assert.match(gcl, /Secure/);
  const last = landingFromCookie(google.jar);
  assert.equal(last.last.gclid, "TEST123");
  assert.equal(last.last.utmSource, "google");
  assert.equal(last.last.utmMedium, "cpc");
  assert.equal(last.last.utmCampaign, null);
  assert.equal(last.last.fbclid, "IwAR0test");
  assert.equal(last.first.utmSource, "meta");
  assert.equal(last.first.utmCampaign, "ya_kulla");
  assert.equal(last.first.fbclid, "IwAR0test");
  assert.equal(last.first.gclid, null);

  const shopPay = decorateCheckoutUrl("/cart/555:1?payment=shop_pay", {
    clicks: readAdClicks(google.jar),
    landing: last,
  });
  const shopPayUrl = new URL(shopPay, "https://shirtat.co");
  assert.equal(shopPayUrl.searchParams.get("payment"), "shop_pay");
  assert.equal(shopPayUrl.searchParams.get("gclid"), "TEST123");
  assert.equal(shopPayUrl.searchParams.get("attributes[_gclid]"), "TEST123");
  assert.equal(shopPayUrl.searchParams.get("attributes[_utm_source]"), "google");
  assert.equal(shopPayUrl.searchParams.get("attributes[_ft_utm_source]"), "meta");
  assert.equal(shopPayUrl.searchParams.get("attributes[_fbclid]"), "IwAR0test");
  assert.equal(shopPayUrl.searchParams.get("attributes[_fbc]"), last.fbc);

  const kept = runCapture({
    cookie: google.jar,
    hostname: "checkout.shirtat.co",
    protocol: "https:",
    search: "",
  });
  assert.equal(kept.writes.length, 0);
  assert.equal(landingFromCookie(kept.jar).last.gclid, "TEST123");
  assert.equal(landingFromCookie(kept.jar).first.utmSource, "meta");

  const attributes = withLandingAttributes(
    [
      { key: "_meta_consent", value: "granted" },
      { key: "_utm_source", value: "old" },
    ],
    last,
  );
  assert.equal(attributes.find((attribute) => attribute.key === "_meta_consent")?.value, "granted");
  assert.equal(attributes.find((attribute) => attribute.key === "_utm_source")?.value, "google");
  assert.equal(
    attributes.find((attribute) => attribute.key === "_ft_utm_campaign")?.value,
    "ya_kulla",
  );
  assert.equal(cartAttributesEqual(attributes, withLandingAttributes(attributes, last)), true);
  assert.equal(
    withLandingAttributes(attributes, null).some((attribute) => attribute.key === "_gclid"),
    false,
  );
  assert.equal(google.jar.includes(ATTRIBUTION_COOKIE), true);
});

function runCapture(input: {
  cookie?: string;
  gpc?: boolean;
  hostname: string;
  marketingAllowed?: boolean;
  protocol: string;
  search: string;
}) {
  const writes: string[] = [];
  const scripts: Array<{ id?: string; src?: string }> = [];
  let jar = input.cookie ?? "";
  const configs: unknown[][] = [];
  const dataLayer: { push: (entry: unknown) => void } = {
    push(entry: unknown) {
      configs.push(Array.from(entry as ArrayLike<unknown>));
    },
  };
  const document = {
    cookie: "",
    createElement() {
      return { async: false, id: "", src: "" };
    },
    getElementById() {
      return null;
    },
    head: {
      appendChild(node: { id?: string; src?: string }) {
        scripts.push(node);
      },
    },
  };
  Object.defineProperty(document, "cookie", {
    get() {
      return jar;
    },
    set(value: string) {
      writes.push(value);
      const pair = value.split(";")[0] ?? "";
      const eq = pair.indexOf("=");
      const name = pair.slice(0, eq).trim();
      const cookieValue = pair.slice(eq + 1).trim();
      const parts = jar.split("; ").filter((part) => part && !part.startsWith(`${name}=`));
      if (!value.includes("Max-Age=0") && cookieValue) parts.push(`${name}=${cookieValue}`);
      jar = parts.join("; ");
    },
  });
  const window = {
    Shopify:
      input.marketingAllowed === undefined
        ? undefined
        : {
            customerPrivacy: {
              marketingAllowed: () => input.marketingAllowed,
            },
          },
    dataLayer,
    gtag: undefined as ((...args: unknown[]) => void) | undefined,
  };
  const sandbox = vm.createContext({
    URLSearchParams,
    document,
    location: { hostname: input.hostname, protocol: input.protocol, search: input.search },
    navigator: { globalPrivacyControl: input.gpc === true },
    window,
  });
  vm.runInContext(adClickCaptureScript(), sandbox);
  return { configs, jar, scripts, writes };
}

function configCount(configs: unknown[][], id: string): number {
  return configs.filter((entry) => entry[0] === "config" && entry[1] === id).length;
}

function runConfig(hostname?: string): unknown[][] {
  const configs: unknown[][] = [];
  const sandbox = vm.createContext({
    Date,
    location: hostname ? { hostname } : undefined,
    window: {
      dataLayer: {
        push(entry: unknown) {
          configs.push(Array.from(entry as ArrayLike<unknown>));
        },
      },
    },
  });
  vm.runInContext(googleTagConfigScript(), sandbox);
  vm.runInContext(googleTagConfigScript(), sandbox);
  return configs;
}
