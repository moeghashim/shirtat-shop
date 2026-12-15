import type { AdsChannel } from "./types";

/**
 * Last saved cart attributes win. A retained click id does not override a later
 * saved campaign. Shopify's visit record is used only when those attributes are absent.
 */

const META_SOURCES = new Set(["facebook", "fb", "ig", "instagram", "meta"]);
const SEARCH_SOURCES = new Set(["bing", "duckduckgo", "google", "yahoo"]);

export interface VisitHint {
  referrerHost: string | null;
  sourceType: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmMedium: string | null;
  utmSource: string | null;
}

export interface OrderAttributionInput {
  attributes: { key: string; value: string }[];
  visit: VisitHint | null;
}

export interface ClassifiedOrder {
  channel: AdsChannel;
  tag: string;
}

function clean(value: string | null | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  return text.slice(0, 80);
}

function readUtm(attributes: Map<string, string>, prefix: "_ft_utm_" | "_utm_") {
  return {
    campaign: clean(attributes.get(`${prefix}campaign`)),
    content: clean(attributes.get(`${prefix}content`)),
    medium: clean(attributes.get(`${prefix}medium`))?.toLowerCase() ?? null,
    source: clean(attributes.get(`${prefix}source`))?.toLowerCase() ?? null,
  };
}

function hasUtm(touch: {
  campaign: string | null;
  content: string | null;
  medium: string | null;
  source: string | null;
}) {
  return Boolean(touch.source || touch.medium || touch.campaign || touch.content);
}

function engineFrom(source: string | null, host: string | null): "bing" | "google" | null {
  if (source === "bing" || host?.includes("bing.")) return "bing";
  if (source === "google" || host?.includes("google.")) return "google";
  return null;
}

function tagFor(
  channel: AdsChannel,
  content: string | null,
  campaign: string | null,
  engine: "bing" | "google" | null,
) {
  const detail = content ?? campaign;
  if (channel === "meta") return detail ? `Meta / ${detail}` : "Meta";
  if (channel === "google") return detail ? `Google Shopping / ${detail}` : "Google Shopping";
  if (channel === "organic") {
    if (engine === "bing") return "Organic / Bing";
    if (engine === "google") return "Organic / Google";
    return "Organic";
  }
  if (channel === "direct") return "Shopify Direct";
  return "Source not recorded";
}

export function classifyAttribution(input: OrderAttributionInput): ClassifiedOrder {
  const attributes = new Map<string, string>();
  for (const attribute of input.attributes) {
    if (!attribute.key || !attribute.value) continue;
    attributes.set(attribute.key, attribute.value);
  }
  const last = readUtm(attributes, "_utm_");
  const first = readUtm(attributes, "_ft_utm_");
  const saved = hasUtm(last) ? last : hasUtm(first) ? first : null;
  const fbclid = attributes.has("_fbclid");
  const gclid = attributes.has("_gclid") || attributes.has("_gbraid") || attributes.has("_wbraid");
  const visit = input.visit;
  const host = visit?.referrerHost?.toLowerCase() ?? null;
  const source = saved?.source ?? visit?.utmSource?.trim().toLowerCase() ?? null;
  const medium = saved?.medium ?? visit?.utmMedium?.trim().toLowerCase() ?? null;
  const campaign = saved?.campaign ?? clean(visit?.utmCampaign);
  const content = saved?.content ?? clean(visit?.utmContent);
  const paidSocial = medium === "paid_social" || medium === "paidsocial";
  const paidClick =
    medium === "cpc" || medium === "ppc" || medium === "paid" || medium === "shopping";
  const savedNamesChannel = Boolean(
    saved &&
    (META_SOURCES.has(saved.source ?? "") ||
      saved.medium === "paid_social" ||
      saved.medium === "paidsocial" ||
      saved.medium === "cpc" ||
      saved.medium === "ppc" ||
      saved.medium === "paid" ||
      saved.medium === "shopping" ||
      saved.medium === "organic" ||
      saved.medium === "organic_search" ||
      saved.medium === "direct" ||
      SEARCH_SOURCES.has(saved.source ?? "") ||
      saved.source === "direct" ||
      saved.source === "(direct)"),
  );
  const meta =
    META_SOURCES.has(source ?? "") ||
    paidSocial ||
    (fbclid && !savedNamesChannel && source !== "google");
  const google =
    !meta &&
    ((source === "google" && (paidClick || medium === "paid_social")) ||
      (medium === "shopping" && source !== "bing") ||
      (gclid && !savedNamesChannel));

  if (meta) return { channel: "meta", tag: tagFor("meta", content, campaign, null) };
  if (google) return { channel: "google", tag: tagFor("google", content, campaign, "google") };

  const engine = engineFrom(source, host);
  const organicMedium = medium === "organic" || medium === "organic_search";
  const visitOrganic = visit?.sourceType?.toUpperCase() === "SEO";
  if (organicMedium || visitOrganic || (SEARCH_SOURCES.has(source ?? "") && !gclid && !fbclid)) {
    return { channel: "organic", tag: tagFor("organic", null, null, engine) };
  }
  if (source === "direct" || source === "(direct)" || medium === "direct") {
    return { channel: "direct", tag: tagFor("direct", null, null, null) };
  }
  return { channel: "unrecorded", tag: tagFor("unrecorded", null, null, null) };
}
