export const AD_CLICK_COOKIE = "_shirtat_gcl";
export const AD_CLICK_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
export const GA_CLIENT_ATTRIBUTE = "_ga_cid";
export const GA_MEASUREMENT_ID = "G-6DT5S4QRGT";
export const GA_SESSION_ATTRIBUTE = "_ga_sid";
export const GOOGLE_ADS_ID = "AW-18587183573";
export const GOOGLE_TAG_SCRIPT_ID = "shirtat-google-tag";

const CLICK_ID_PATTERN = /^[A-Za-z0-9._~-]{1,512}$/;
const GL_PATTERN = /^[A-Za-z0-9*._~-]{1,2048}$/;

export interface AdClickIds {
  gbraid: string | null;
  gclid: string | null;
  gl: string | null;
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
  return `window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};if(!window.__shirtatGtag){window.__shirtatGtag=1;window.gtag("js",new Date());window.gtag("config",${ga});window.gtag("config",${aw});}`;
}

export function decorateCheckoutUrl(
  url: string,
  input?: {
    clicks?: AdClickIds | null;
    ga?: GaCheckoutIds | null;
    gl?: string | null;
  },
): string {
  const withGa = input?.ga ? checkoutUrlWithGaAttributes(url, input.ga) : url;
  const clicks = input?.clicks;
  const gclid = validClickId(clicks?.gclid);
  const gbraid = validClickId(clicks?.gbraid);
  const wbraid = validClickId(clicks?.wbraid);
  const gl = validGl(input?.gl) ?? validGl(clicks?.gl);
  if (!gclid && !gbraid && !wbraid && !gl) return withGa;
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
  if (absolute) return parsed.toString();
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

// No Consent Mode default: a denied default would drop the click, and nothing on the page updates it to granted.
// The page head loads the one Google tag. This script only stores the click so checkout can keep it.
export function adClickCaptureScript(): string {
  const clickSource = JSON.stringify(CLICK_ID_PATTERN.source);
  const cookie = JSON.stringify(AD_CLICK_COOKIE);
  const consentCookie = JSON.stringify("_tracking_consent");
  const glSource = JSON.stringify(GL_PATTERN.source);
  const maxAge = String(AD_CLICK_MAX_AGE_SECONDS);
  return `(function(){
try {
  var cookieName = ${cookie};
  var hasCookie = document.cookie.indexOf(cookieName + "=") !== -1;
  var params = new URLSearchParams(location.search);
  var clickPattern = new RegExp(${clickSource});
  var glPattern = new RegExp(${glSource});
  function clickId(value) {
    return value && clickPattern.test(value) ? value : "";
  }
  function glId(value) {
    return value && glPattern.test(value) ? value : "";
  }
  var gclid = clickId(params.get("gclid"));
  var gbraid = clickId(params.get("gbraid"));
  var wbraid = clickId(params.get("wbraid"));
  var gl = glId(params.get("_gl"));
  var present = Boolean(gclid || gbraid || wbraid);
  if (!present && !gl && !hasCookie) return;
  if (storageDenied()) {
    if (hasCookie) writeCookie("", "0");
    return;
  }
  if (!present && !gl) return;
  var stored = new URLSearchParams();
  if (gclid) stored.set("gclid", gclid);
  if (gbraid) stored.set("gbraid", gbraid);
  if (wbraid) stored.set("wbraid", wbraid);
  if (gl) stored.set("_gl", gl);
  var body = stored.toString();
  if (body.length > 3500) {
    stored.delete("_gl");
    body = stored.toString();
  }
  if (!body || body.length > 3500) return;
  writeCookie(encodeURIComponent(body), "${maxAge}");
} catch (e) {}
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
function writeCookie(value, maxAge) {
  var secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = cookieName + "=" + value + "; Max-Age=" + maxAge + "; Path=/; SameSite=Lax" + cookieSuffix() + secure;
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

function validClickId(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return CLICK_ID_PATTERN.test(trimmed) ? trimmed : null;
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
