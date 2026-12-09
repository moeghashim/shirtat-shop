export const AD_CLICK_COOKIE = "_shirtat_gcl";
export const AD_CLICK_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
export const ATTRIBUTION_COOKIE = "_shirtat_attr";
export const GA_CLIENT_ATTRIBUTE = "_ga_cid";
export const GA_MEASUREMENT_ID = "G-6DT5S4QRGT";
export const GA_SESSION_ATTRIBUTE = "_ga_sid";
export const GCL_AW_COOKIE = "_gcl_aw";
export const GCL_GB_COOKIE = "_gcl_gb";
export const GOOGLE_ADS_ID = "AW-18587183573";
export const GOOGLE_TAG_SCRIPT_ID = "shirtat-google-tag";
export const META_FBC_COOKIE = "_fbc";
export const META_FBP_COOKIE = "_fbp";

const CLICK_ID_PATTERN = /^[A-Za-z0-9._~-]{1,512}$/;
const FBCLID_PATTERN = /^[A-Za-z0-9._~-]{1,200}$/;
const GL_PATTERN = /^[A-Za-z0-9*._~-]{1,2048}$/;
const META_BROWSER_ID_PATTERN = /^fb\.\d+\.[^\s;]{1,240}$/;
// A space is a real campaign character. A semicolon or a line break would break the cookie.
const UTM_PATTERN = /^[^;\n\r\t\f\v]{1,200}$/;

const LANDING_ATTRIBUTE_KEYS = [
  "_fbc",
  "_fbclid",
  "_fbp",
  "_ft_fbclid",
  "_ft_gclid",
  "_ft_utm_campaign",
  "_ft_utm_content",
  "_ft_utm_medium",
  "_ft_utm_source",
  "_ft_utm_term",
  "_gbraid",
  "_gclid",
  "_utm_campaign",
  "_utm_content",
  "_utm_medium",
  "_utm_source",
  "_utm_term",
  "_wbraid",
] as const;

export interface AdClickIds {
  gbraid: string | null;
  gclid: string | null;
  gl: string | null;
  wbraid: string | null;
}

export interface CampaignTouch {
  fbclid: string | null;
  gclid: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmMedium: string | null;
  utmSource: string | null;
  utmTerm: string | null;
}

export interface LandingAttribution {
  fbc: string | null;
  fbp: string | null;
  first: CampaignTouch;
  gbraid: string | null;
  last: CampaignTouch;
  wbraid: string | null;
}

export interface GaCheckoutIds {
  clientId: string | null;
  sessionId: string | null;
}

export function gaSessionCookieName(measurementId = GA_MEASUREMENT_ID): string {
  return `_ga_${measurementId.replace(/^G-/, "")}`;
}

export function readGaCheckoutIds(cookieHeader: string | null | undefined): GaCheckoutIds {
  return {
    clientId: gaClientId(readCookie(cookieHeader, "_ga")),
    sessionId: gaSessionId(readCookie(cookieHeader, gaSessionCookieName())),
  };
}

// `_ga` is `GA1.<domain>.<random>.<timestamp>`. Measurement Protocol wants `<random>.<timestamp>`.
export function gaClientId(value: string | null | undefined): string | null {
  const decoded = decodeCookieValue(value);
  if (!decoded) return null;
  const stripped = decoded.replace(/^GA1\.\d+\./, "");
  return /^\d+\.\d+$/.test(stripped) ? stripped : null;
}

// GS1 is positional (`GS1.1.<sessionId>.…`). GS2 names fields (`s<sessionId>$o…`) in any order.
export function gaSessionId(value: string | null | undefined): string | null {
  const decoded = decodeCookieValue(value);
  if (!decoded) return null;
  if (/^\d{1,20}$/.test(decoded)) return decoded;
  if (decoded.startsWith("GS2.")) {
    const body = decoded.split(".").slice(2).join(".");
    for (const part of body.split("$")) {
      if (part.startsWith("s") && /^\d{1,20}$/.test(part.slice(1))) return part.slice(1);
    }
    return null;
  }
  if (decoded.startsWith("GS1.")) {
    const session = decoded.split(".")[2] ?? "";
    return /^\d{1,20}$/.test(session) ? session : null;
  }
  return null;
}

export function withGaCheckoutAttributes(
  attributes: ReadonlyArray<{ key: string; value?: string | null }>,
  ids: GaCheckoutIds,
): Array<{ key: string; value: string }> {
  const next: Array<{ key: string; value: string }> = [];
  for (const attribute of attributes) {
    if (!attribute.key || isGaCheckoutKey(attribute.key) || attribute.value == null) continue;
    next.push({ key: attribute.key, value: attribute.value });
  }
  const clientId = ids.clientId ?? storedAttribute(attributes, GA_CLIENT_ATTRIBUTE);
  const sessionId = ids.sessionId ?? storedAttribute(attributes, GA_SESSION_ATTRIBUTE);
  if (clientId) next.push({ key: GA_CLIENT_ATTRIBUTE, value: clientId });
  if (sessionId) next.push({ key: GA_SESSION_ATTRIBUTE, value: sessionId });
  return next;
}

export function checkoutUrlWithGaAttributes(url: string, ids: GaCheckoutIds): string {
  if (!ids.clientId && !ids.sessionId) return url;
  const absolute = /^[a-z][a-z\d+\-.]*:/i.test(url);
  let parsed: URL;
  try {
    parsed = new URL(url, "https://shirtat.co");
  } catch {
    return url;
  }
  if (ids.clientId) parsed.searchParams.set(`attributes[${GA_CLIENT_ATTRIBUTE}]`, ids.clientId);
  if (ids.sessionId) parsed.searchParams.set(`attributes[${GA_SESSION_ATTRIBUTE}]`, ids.sessionId);
  if (absolute) return parsed.toString();
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function emptyAdClicks(): AdClickIds {
  return { gbraid: null, gclid: null, gl: null, wbraid: null };
}

export function adClicksFromSearch(search: string): AdClickIds {
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  } catch {
    return emptyAdClicks();
  }
  return {
    gbraid: validClickId(params.get("gbraid")),
    gclid: validClickId(params.get("gclid")),
    gl: validGl(params.get("_gl")),
    wbraid: validClickId(params.get("wbraid")),
  };
}

export function landingHasAdClick(search: string): boolean {
  const ids = adClicksFromSearch(search);
  return Boolean(ids.gclid || ids.gbraid || ids.wbraid);
}

export function serializeAdClicks(ids: AdClickIds): string | null {
  const params = new URLSearchParams();
  const gclid = validClickId(ids.gclid);
  const gbraid = validClickId(ids.gbraid);
  const wbraid = validClickId(ids.wbraid);
  const gl = validGl(ids.gl);
  if (gclid) params.set("gclid", gclid);
  if (gbraid) params.set("gbraid", gbraid);
  if (wbraid) params.set("wbraid", wbraid);
  if (gl) params.set("_gl", gl);
  const value = params.toString();
  return value || null;
}

export function readAdClicks(cookieHeader: string | null | undefined): AdClickIds {
  const raw = readCookie(cookieHeader, AD_CLICK_COOKIE);
  if (!raw) return emptyAdClicks();
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return adClicksFromSearch(decoded);
}

// shirtat.co and its subdomains share the cookie. Preview hosts keep a host-only cookie.
export function adClickCookieDomain(hostname: string): string | null {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (host === "shirtat.co" || host.endsWith(".shirtat.co")) return ".shirtat.co";
  return null;
}

// Unknown consent still stores click ids because the privacy banner is off; GPC, _tracking_consent, or Customer Privacy denial does not.
export function adClickStorageAllowed(input: {
  analyticsAllowed?: boolean | null;
  globalPrivacyControl?: boolean;
  marketingAllowed?: boolean | null;
  saleOfDataAllowed?: boolean | null;
  trackingConsentCookie?: string | null;
}): boolean {
  if (input.globalPrivacyControl) return false;
  if (
    input.analyticsAllowed === false ||
    input.marketingAllowed === false ||
    input.saleOfDataAllowed === false
  ) {
    return false;
  }
  if (explicitTrackingDenial(input.trackingConsentCookie)) return false;
  return true;
}

export function explicitTrackingDenial(cookieHeader: string | null | undefined): boolean {
  const raw = readCookie(cookieHeader, "_tracking_consent");
  if (!raw) return false;
  const data = parseJsonCookie(raw);
  if (!data) return false;
  const cmp = nestedRecord(data, ["con", "CMP"]) ?? nestedRecord(data, ["consent", "CMP"]);
  const flags = cmp
    ? [cmp.a, cmp.m, cmp.s]
    : [
        data.analytics,
        data.analyticsProcessingAllowed,
        data.marketing,
        data.marketingAllowed,
        data.saleOfData,
        data.saleOfDataAllowed,
        data.sale_of_data,
      ];
  return flags.some(isDeniedFlag);
}

export function browserAdClicksAllowed(): boolean {
  if (typeof document === "undefined") return false;
  const privacy = customerPrivacyFlags();
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  return adClickStorageAllowed({
    analyticsAllowed: privacy.analyticsAllowed,
    globalPrivacyControl: gpc === true,
    marketingAllowed: privacy.marketingAllowed,
    saleOfDataAllowed: privacy.saleOfDataAllowed,
    trackingConsentCookie: document.cookie,
  });
}

export function emptyCampaignTouch(): CampaignTouch {
  return {
    fbclid: null,
    gclid: null,
    utmCampaign: null,
    utmContent: null,
    utmMedium: null,
    utmSource: null,
    utmTerm: null,
  };
}

export function emptyLandingAttribution(): LandingAttribution {
  return {
    fbc: null,
    fbp: null,
    first: emptyCampaignTouch(),
    gbraid: null,
    last: emptyCampaignTouch(),
    wbraid: null,
  };
}

export function landingFromCookie(cookieHeader: string | null | undefined): LandingAttribution {
  const clicks = readAdClicks(cookieHeader);
  const params = attributionParams(cookieHeader);
  return {
    fbc: validMetaBrowserId(readCookie(cookieHeader, META_FBC_COOKIE)),
    fbp: validMetaBrowserId(readCookie(cookieHeader, META_FBP_COOKIE)),
    first: {
      fbclid: validFbclid(params.get("ft_fbclid")),
      gclid: validClickId(params.get("ft_gclid")),
      utmCampaign: validUtm(params.get("ft_utm_campaign")),
      utmContent: validUtm(params.get("ft_utm_content")),
      utmMedium: validUtm(params.get("ft_utm_medium")),
      utmSource: validUtm(params.get("ft_utm_source")),
      utmTerm: validUtm(params.get("ft_utm_term")),
    },
    gbraid: clicks.gbraid,
    last: {
      fbclid: validFbclid(params.get("fbclid")),
      gclid: clicks.gclid,
      utmCampaign: validUtm(params.get("utm_campaign")),
      utmContent: validUtm(params.get("utm_content")),
      utmMedium: validUtm(params.get("utm_medium")),
      utmSource: validUtm(params.get("utm_source")),
      utmTerm: validUtm(params.get("utm_term")),
    },
    wbraid: clicks.wbraid,
  };
}

export function withLandingAttributes(
  attributes: ReadonlyArray<{ key: string; value?: string | null }>,
  landing: LandingAttribution | null,
): Array<{ key: string; value: string }> {
  const next: Array<{ key: string; value: string }> = [];
  for (const attribute of attributes) {
    if (!attribute.key || isLandingAttributeKey(attribute.key) || attribute.value == null) continue;
    if (!attribute.value) continue;
    next.push({ key: attribute.key, value: attribute.value });
  }
  if (!landing) return next;
  const values = new Map<string, string | null>([
    ["_fbc", validMetaBrowserId(landing.fbc)],
    ["_fbclid", landing.last.fbclid],
    ["_fbp", validMetaBrowserId(landing.fbp)],
    ["_ft_fbclid", landing.first.fbclid],
    ["_ft_gclid", validClickId(landing.first.gclid)],
    ["_ft_utm_campaign", landing.first.utmCampaign],
    ["_ft_utm_content", landing.first.utmContent],
    ["_ft_utm_medium", landing.first.utmMedium],
    ["_ft_utm_source", landing.first.utmSource],
    ["_ft_utm_term", landing.first.utmTerm],
    ["_gbraid", validClickId(landing.gbraid)],
    ["_gclid", validClickId(landing.last.gclid)],
    ["_utm_campaign", landing.last.utmCampaign],
    ["_utm_content", landing.last.utmContent],
    ["_utm_medium", landing.last.utmMedium],
    ["_utm_source", landing.last.utmSource],
    ["_utm_term", landing.last.utmTerm],
    ["_wbraid", validClickId(landing.wbraid)],
  ]);
  for (const key of LANDING_ATTRIBUTE_KEYS) {
    const value = values.get(key);
    if (value) next.push({ key, value });
  }
  return next;
}

export function cartAttributesEqual(
  left: ReadonlyArray<{ key: string; value?: string | null }>,
  right: ReadonlyArray<{ key: string; value?: string | null }>,
): boolean {
  const listed = (attributes: ReadonlyArray<{ key: string; value?: string | null }>) => {
    const values = new Map<string, string>();
    for (const attribute of attributes) {
      if (!attribute.key || !attribute.value) continue;
      values.set(attribute.key, attribute.value);
    }
    return values;
  };
  const a = listed(left);
  const b = listed(right);
  if (a.size !== b.size) return false;
  for (const [key, value] of a) {
    if (b.get(key) !== value) return false;
  }
  return true;
}

export function googleTagScriptSrc(measurementId = GA_MEASUREMENT_ID): string {
  return `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
}

// One pass per document. A second pass would send another GA4 page_view. Ads config is not a conversion.
export function googleTagConfigScript(
  measurementId = GA_MEASUREMENT_ID,
  adsId = GOOGLE_ADS_ID,
): string {
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) {
    throw new Error("Invalid Google tag id");
  }
  if (!/^AW-\d+$/.test(adsId)) {
    throw new Error("Invalid Google Ads id");
  }
  const ga = JSON.stringify(measurementId);
  const aw = JSON.stringify(adsId);
  // The Ads config is the click linker only. Shopify's channel sends page views. GA4 keeps its own page view.
  return `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};if(!window.__shirtatGtag){window.__shirtatGtag=1;var cookieDomain="auto";try{var host=String(location.hostname||"").toLowerCase().replace(/\\.$/,"");var root=".shirtat.co";if(host===root.slice(1)||(host.length>root.length&&host.slice(-root.length)===root))cookieDomain="shirtat.co";}catch(e){}window.gtag("js",new Date());window.gtag("set","linker",{"accept_incoming":true,"domains":["shirtat.co","checkout.shirtat.co"]});window.gtag("config",${ga},{"cookie_domain":cookieDomain,"linker":{"accept_incoming":true,"domains":["shirtat.co","checkout.shirtat.co"]}});window.gtag("config",${aw},{"cookie_domain":cookieDomain,"send_page_view":false,"linker":{"accept_incoming":true,"domains":["shirtat.co","checkout.shirtat.co"]}});}`;
}

export function decorateCheckoutUrl(
  url: string,
  input?: {
    clicks?: AdClickIds | null;
    ga?: GaCheckoutIds | null;
    gl?: string | null;
    landing?: LandingAttribution | null;
  },
): string {
  const withGa = input?.ga ? checkoutUrlWithGaAttributes(url, input.ga) : url;
  const clicks = input?.clicks;
  const gclid = validClickId(clicks?.gclid);
  const gbraid = validClickId(clicks?.gbraid);
  const wbraid = validClickId(clicks?.wbraid);
  const gl = validGl(input?.gl) ?? validGl(clicks?.gl);
  const landingAttributes = withLandingAttributes([], input?.landing ?? null);
  if (!gclid && !gbraid && !wbraid && !gl && landingAttributes.length === 0) return withGa;
  const absolute = /^[a-z][a-z\d+\-.]*:/i.test(withGa);
  let parsed: URL;
  try {
    parsed = new URL(withGa, "https://shirtat.co");
  } catch {
    return withGa;
  }
  if (gclid) parsed.searchParams.set("gclid", gclid);
  if (gbraid) parsed.searchParams.set("gbraid", gbraid);
  if (wbraid) parsed.searchParams.set("wbraid", wbraid);
  if (gl) parsed.searchParams.set("_gl", gl);
  for (const attribute of landingAttributes) {
    parsed.searchParams.set(`attributes[${attribute.key}]`, attribute.value);
  }
  if (!input?.landing) {
    if (gclid) parsed.searchParams.set("attributes[_gclid]", gclid);
    if (gbraid) parsed.searchParams.set("attributes[_gbraid]", gbraid);
    if (wbraid) parsed.searchParams.set("attributes[_wbraid]", wbraid);
  }
  if (absolute) return parsed.toString();
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

// _gcl_aw on .shirtat.co is the click id checkout.shirtat.co's Google tag reads. The touch cookie is what the order stores.
export function adClickCaptureScript(): string {
  const attrCookie = JSON.stringify(ATTRIBUTION_COOKIE);
  const clickCookie = JSON.stringify(AD_CLICK_COOKIE);
  const clickSource = JSON.stringify(CLICK_ID_PATTERN.source);
  const consentCookie = JSON.stringify("_tracking_consent");
  const fbSource = JSON.stringify(FBCLID_PATTERN.source);
  const fbcCookie = JSON.stringify(META_FBC_COOKIE);
  const gclAw = JSON.stringify(GCL_AW_COOKIE);
  const gclGb = JSON.stringify(GCL_GB_COOKIE);
  const glSource = JSON.stringify(GL_PATTERN.source);
  const maxAge = String(AD_CLICK_MAX_AGE_SECONDS);
  return `(function(){
try {
  var attrName = ${attrCookie};
  var clickName = ${clickCookie};
  var fbcName = ${fbcCookie};
  var gclAwName = ${gclAw};
  var gclGbName = ${gclGb};
  var params = new URLSearchParams(location.search);
  var clickPattern = new RegExp(${clickSource});
  var fbPattern = new RegExp(${fbSource});
  var glPattern = new RegExp(${glSource});
  function clickId(value) {
    return value && clickPattern.test(value) ? value : "";
  }
  function fbId(value) {
    return value && fbPattern.test(value) ? value : "";
  }
  function glId(value) {
    return value && glPattern.test(value) ? value : "";
  }
  function utm(value) {
    if (!value) return "";
    var trimmed = String(value).trim();
    if (!trimmed || trimmed.length > 200 || /[;\\n\\r\\t\\f\\v]/.test(trimmed)) return "";
    return trimmed;
  }
  var gclid = clickId(params.get("gclid"));
  var gbraid = clickId(params.get("gbraid"));
  var wbraid = clickId(params.get("wbraid"));
  var gl = glId(params.get("_gl"));
  var fbclid = fbId(params.get("fbclid"));
  var utmSource = utm(params.get("utm_source"));
  var utmMedium = utm(params.get("utm_medium"));
  var utmCampaign = utm(params.get("utm_campaign"));
  var utmContent = utm(params.get("utm_content"));
  var utmTerm = utm(params.get("utm_term"));
  var google = Boolean(gclid || gbraid || wbraid);
  var campaign = Boolean(utmSource || utmMedium || utmCampaign || utmContent || utmTerm || fbclid);
  if (!google && !gl && !campaign && !has(clickName) && !has(attrName)) return;
  if (storageDenied()) {
    clear(clickName);
    clear(attrName);
    clear(gclAwName);
    clear(gclGbName);
    clear(fbcName);
    return;
  }
  if (google || gl) {
    var storedClick = readParams(clickName);
    if (gclid) storedClick.set("gclid", gclid);
    if (gbraid) storedClick.set("gbraid", gbraid);
    if (wbraid) storedClick.set("wbraid", wbraid);
    if (gl) storedClick.set("_gl", gl);
    var clickBody = storedClick.toString();
    if (clickBody.length > 3500) {
      storedClick.delete("_gl");
      clickBody = storedClick.toString();
    }
    if (clickBody && clickBody.length <= 3500) write(clickName, encodeURIComponent(clickBody));
  }
  var nowMs = Date.now();
  var nowSec = Math.round(nowMs / 1000);
  if (gclid) write(gclAwName, "GCL." + nowSec + "." + gclid);
  var braid = wbraid || gbraid;
  if (braid) write(gclGbName, "GCL." + nowSec + "." + braid);
  if (fbclid) write(fbcName, "fb.1." + nowMs + "." + fbclid);
  if (campaign || google) {
    var stored = readParams(attrName);
    if (utmSource || utmMedium || utmCampaign || utmContent || utmTerm) {
      stored.delete("utm_source");
      stored.delete("utm_medium");
      stored.delete("utm_campaign");
      stored.delete("utm_content");
      stored.delete("utm_term");
      if (utmSource) stored.set("utm_source", utmSource);
      if (utmMedium) stored.set("utm_medium", utmMedium);
      if (utmCampaign) stored.set("utm_campaign", utmCampaign);
      if (utmContent) stored.set("utm_content", utmContent);
      if (utmTerm) stored.set("utm_term", utmTerm);
    }
    if (fbclid) stored.set("fbclid", fbclid);
    if (!stored.get("ft")) {
      stored.set("ft", "1");
      copyFirst(stored, "utm_source", "ft_utm_source");
      copyFirst(stored, "utm_medium", "ft_utm_medium");
      copyFirst(stored, "utm_campaign", "ft_utm_campaign");
      copyFirst(stored, "utm_content", "ft_utm_content");
      copyFirst(stored, "utm_term", "ft_utm_term");
      if (gclid) stored.set("ft_gclid", gclid);
      if (fbclid) stored.set("ft_fbclid", fbclid);
    }
    var attrBody = stored.toString();
    if (attrBody && attrBody.length <= 3500) write(attrName, encodeURIComponent(attrBody));
  }
} catch (e) {}
function has(name) {
  return new RegExp("(?:^|; )" + name + "=").test(document.cookie);
}
function readParams(name) {
  var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  var parsed = new URLSearchParams();
  if (!match) return parsed;
  try {
    parsed = new URLSearchParams(decodeURIComponent(match[1]));
  } catch (err) {}
  return parsed;
}
function copyFirst(params, from, to) {
  var value = params.get(from);
  if (value) params.set(to, value);
}
function storageDenied() {
  if (navigator.globalPrivacyControl === true) return true;
  var privacy = window.Shopify && window.Shopify.customerPrivacy;
  if (privacy) {
    var methods = ["analyticsProcessingAllowed", "marketingAllowed", "saleOfDataAllowed"];
    for (var i = 0; i < methods.length; i++) {
      var method = privacy[methods[i]];
      try {
        if (typeof method === "function" && method.call(privacy) === false) return true;
      } catch (err) {}
    }
  }
  var match = document.cookie.match(new RegExp("(?:^|; )" + ${consentCookie} + "=([^;]*)"));
  if (!match) return false;
  try {
    var data = JSON.parse(decodeURIComponent(match[1]));
    var cmp = data && data.con && data.con.CMP;
    if (!cmp && data && data.consent) cmp = data.consent.CMP;
    var flags = cmp ? [cmp.a, cmp.m, cmp.s] : [data.analytics, data.analyticsProcessingAllowed, data.marketing, data.marketingAllowed, data.saleOfData, data.saleOfDataAllowed, data.sale_of_data];
    for (var j = 0; j < flags.length; j++) {
      var flag = flags[j];
      if (flag === false || flag === "0" || flag === "no") return true;
    }
  } catch (err) {}
  return false;
}
function cookieSuffix() {
  var host = String(location.hostname || "").toLowerCase().replace(/\\.$/, "");
  var root = ".shirtat.co";
  if (host === "shirtat.co" || (host.length > root.length && host.slice(-root.length) === root)) {
    return "; Domain=.shirtat.co";
  }
  return "";
}
function write(name, value) {
  var secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = name + "=" + value + "; Max-Age=${maxAge}; Path=/; SameSite=Lax" + cookieSuffix() + secure;
}
function clear(name) {
  if (!has(name)) return;
  var secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = name + "=" + "; Max-Age=0; Path=/; SameSite=Lax" + cookieSuffix() + secure;
}
})();`;
}

function storedAttribute(
  attributes: ReadonlyArray<{ key: string; value?: string | null }>,
  key: string,
): string | null {
  for (const attribute of attributes) {
    if (attribute.key?.toLowerCase() !== key) continue;
    return typeof attribute.value === "string" && attribute.value ? attribute.value : null;
  }
  return null;
}

function isGaCheckoutKey(key: string): boolean {
  const name = key.toLowerCase();
  return name === GA_CLIENT_ATTRIBUTE || name === GA_SESSION_ATTRIBUTE;
}

function readCookie(header: string | null | undefined, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    if (part.slice(0, separator).trim() !== name) continue;
    const value = part.slice(separator + 1).trim();
    return value || null;
  }
  return null;
}

function decodeCookieValue(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

function isLandingAttributeKey(key: string): boolean {
  return (LANDING_ATTRIBUTE_KEYS as readonly string[]).includes(key);
}

function attributionParams(cookieHeader: string | null | undefined): URLSearchParams {
  const raw = readCookie(cookieHeader, ATTRIBUTION_COOKIE);
  if (!raw) return new URLSearchParams();
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  try {
    return new URLSearchParams(decoded);
  } catch {
    return new URLSearchParams();
  }
}

function validClickId(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return CLICK_ID_PATTERN.test(trimmed) ? trimmed : null;
}

function validFbclid(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return FBCLID_PATTERN.test(trimmed) ? trimmed : null;
}

function validUtm(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return UTM_PATTERN.test(trimmed) ? trimmed : null;
}

function validMetaBrowserId(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return META_BROWSER_ID_PATTERN.test(trimmed) ? trimmed : null;
}

function validGl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  const raw = trimmed.startsWith("_gl=") ? trimmed.slice(4) : trimmed;
  return GL_PATTERN.test(raw) ? raw : null;
}

function isDeniedFlag(value: unknown): boolean {
  return value === false || value === "0" || value === "no";
}

function parseJsonCookie(raw: string): Record<string, unknown> | null {
  const candidates = [raw];
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded !== raw) candidates.unshift(decoded);
  } catch {
    // The cookie is already plain JSON.
  }
  for (const candidate of candidates) {
    try {
      const data: unknown = JSON.parse(candidate);
      if (isRecord(data)) return data;
    } catch {
      // Try the other spelling.
    }
  }
  return null;
}

function nestedRecord(
  record: Record<string, unknown>,
  path: string[],
): Record<string, unknown> | null {
  let current: unknown = record;
  for (const key of path) {
    if (!isRecord(current)) return null;
    current = current[key];
  }
  return isRecord(current) ? current : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function customerPrivacyFlags(): {
  analyticsAllowed: boolean | null;
  marketingAllowed: boolean | null;
  saleOfDataAllowed: boolean | null;
} {
  const privacy = (
    window as Window & {
      Shopify?: {
        customerPrivacy?: {
          analyticsProcessingAllowed?: () => boolean;
          marketingAllowed?: () => boolean;
          saleOfDataAllowed?: () => boolean;
        };
      };
    }
  ).Shopify?.customerPrivacy;
  return {
    analyticsAllowed: privacyFlag(privacy?.analyticsProcessingAllowed),
    marketingAllowed: privacyFlag(privacy?.marketingAllowed),
    saleOfDataAllowed: privacyFlag(privacy?.saleOfDataAllowed),
  };
}

function privacyFlag(method: (() => boolean) | undefined): boolean | null {
  if (!method) return null;
  try {
    const value = method();
    return typeof value === "boolean" ? value : null;
  } catch {
    return null;
  }
}
