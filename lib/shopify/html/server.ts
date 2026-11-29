import { Parser } from "htmlparser2";

// Shirtat's allow-list, including dir and lang so Arabic descriptions keep their direction.
// Wider template markup (classes, arbitrary styles, any https iframe) stays out.
const ALLOWED_TAGS = new Set([
  "a",
  "abbr",
  "address",
  "article",
  "aside",
  "b",
  "bdi",
  "bdo",
  "blockquote",
  "br",
  "caption",
  "cite",
  "code",
  "col",
  "colgroup",
  "data",
  "dd",
  "del",
  "dfn",
  "div",
  "dl",
  "dt",
  "em",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "hgroup",
  "hr",
  "i",
  "iframe",
  "img",
  "ins",
  "kbd",
  "li",
  "main",
  "mark",
  "nav",
  "ol",
  "p",
  "pre",
  "q",
  "rb",
  "rp",
  "rt",
  "rtc",
  "ruby",
  "s",
  "samp",
  "section",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "time",
  "tr",
  "u",
  "ul",
  "var",
  "wbr",
]);

const GLOBAL_ATTRIBUTES = new Set(["dir", "lang", "style"]);

const TAG_ATTRIBUTES: Record<string, Set<string>> = {
  a: new Set(["href", "name", "rel", "target", "title"]),
  iframe: new Set([
    "allow",
    "allowfullscreen",
    "height",
    "loading",
    "referrerpolicy",
    "src",
    "title",
    "width",
  ]),
  img: new Set(["alt", "height", "loading", "sizes", "src", "srcset", "title", "width"]),
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan", "scope"]),
};

const EMBED_DOMAINS = ["vimeo.com", "youtube-nocookie.com", "youtube.com"];

const STYLE_RULES: Record<string, RegExp> = {
  color: /^(?:#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]+)$/i,
  "text-align": /^(?:center|end|justify|left|right|start)$/,
  "text-decoration": /^(?:line-through|none|underline)$/,
};

const EMPTY_ATTRIBUTES = new Set(["allowfullscreen", "alt"]);

// htmlparser2 reads script, style, textarea, and xmp as raw text, so a discarded one takes its content with it.
const DISCARDED_WITH_CONTENT_TAGS = new Set(["option", "script", "style", "textarea", "xmp"]);

const SELF_CLOSING_TAGS = new Set(["br", "col", "hr", "img", "wbr"]);

const URL_ATTRIBUTES = new Set(["cite", "href", "src"]);

const DEFAULT_SCHEMES = ["http", "https", "mailto", "tel"];

const SCHEMES_BY_TAG: Record<string, string[]> = {
  iframe: ["https"],
  img: ["http", "https"],
};

const SRCSET_WHITESPACE = /[\t\n\f\r ]/;

interface OpenElement {
  discarded: boolean;
  hasSrc: boolean;
  name: string;
  start: number;
}

function escapeText(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Browsers ignore control characters, spaces, and comments when they read a URL's scheme.
function normalizeUrl(url: string): string {
  let compact = "";
  for (const char of url) if (char > " ") compact += char;
  let normalized = "";
  let position = 0;
  while (position < compact.length) {
    const open = compact.indexOf("<!--", position);
    const close = open === -1 ? -1 : compact.indexOf("-->", open + 4);
    if (close === -1) return normalized + compact.slice(position);
    normalized += compact.slice(position, open);
    position = close + 3;
  }
  return normalized;
}

function hasAllowedScheme(tag: string, url: string): boolean {
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(normalizeUrl(url))?.[1];
  if (!scheme) return true;
  // Own keys only. constructor and __proto__ are inherited and are not allow-list entries.
  const schemes = Object.hasOwn(SCHEMES_BY_TAG, tag) ? SCHEMES_BY_TAG[tag] : DEFAULT_SCHEMES;
  return schemes.includes(scheme.toLowerCase());
}

function iframeSrcAllowed(url: string): boolean {
  const normalized = normalizeUrl(url);
  if (!/^https:/i.test(normalized)) return false;
  let host: string;
  try {
    host = new URL(normalized).hostname.toLowerCase();
  } catch {
    return false;
  }
  return EMBED_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function sanitizeStyle(value: string): string | undefined {
  const kept: string[] = [];
  for (const declaration of value.split(";")) {
    const index = declaration.indexOf(":");
    if (index === -1) continue;
    const property = declaration.slice(0, index).trim().toLowerCase();
    const raw = declaration.slice(index + 1).trim();
    const rule = Object.hasOwn(STYLE_RULES, property) ? STYLE_RULES[property] : undefined;
    if (!rule?.test(raw)) continue;
    kept.push(`${property}: ${raw}`);
  }
  return kept.length > 0 ? kept.join("; ") : undefined;
}

function sanitizeSrcset(tag: string, srcset: string): string {
  const candidates: string[] = [];
  let position = 0;
  while (position < srcset.length) {
    if (SRCSET_WHITESPACE.test(srcset[position]!) || srcset[position] === ",") {
      position++;
      continue;
    }
    let end = position;
    while (end < srcset.length && !SRCSET_WHITESPACE.test(srcset[end]!)) end++;
    let urlEnd = end;
    while (srcset[urlEnd - 1] === ",") urlEnd--;
    const url = srcset.slice(position, urlEnd);
    let descriptors = "";
    if (urlEnd < end) {
      position = end;
    } else {
      const comma = srcset.indexOf(",", end);
      const stop = comma === -1 ? srcset.length : comma;
      descriptors = srcset.slice(end, stop).trim().split(/\s+/).join(" ");
      position = stop + 1;
    }
    if (hasAllowedScheme(tag, url)) candidates.push(descriptors ? `${url} ${descriptors}` : url);
  }
  return candidates.join(", ");
}

function attributeAllowed(tag: string, name: string): boolean {
  if (name.startsWith("on")) return false;
  if (GLOBAL_ATTRIBUTES.has(name)) return true;
  return Object.hasOwn(TAG_ATTRIBUTES, tag) ? TAG_ATTRIBUTES[tag].has(name) : false;
}

function sanitizeAttribute(tag: string, name: string, value: string): string | undefined {
  if (!attributeAllowed(tag, name)) return undefined;
  if (name === "style") return sanitizeStyle(value);
  if (value === "") return EMPTY_ATTRIBUTES.has(name) ? "" : undefined;
  if (tag === "iframe" && name === "src") return iframeSrcAllowed(value) ? value : undefined;
  if (URL_ATTRIBUTES.has(name) && !hasAllowedScheme(tag, value)) return undefined;
  if (name === "srcset") return sanitizeSrcset(tag, value) || undefined;
  return value;
}

// Shopify returns rich text exactly as staff and apps wrote it, scripts and event handlers included.
export function sanitizeShopifyHtml(html: string): string {
  let result = "";
  let skippedDepth = 0;
  const stack: OpenElement[] = [];

  const parser = new Parser({
    onclosetag(name) {
      if (skippedDepth > 0 && --skippedDepth > 0) return;
      const element = stack.at(-1);
      if (element?.name !== name) return;
      stack.pop();
      if (element.discarded || SELF_CLOSING_TAGS.has(name)) return;
      // An iframe loses its src unless it is an allowlisted https embed; drop it rather than render an empty frame.
      if (name === "iframe" && !element.hasSrc) {
        result = result.slice(0, element.start);
        return;
      }
      result += `</${name}>`;
    },
    onopentag(name, attribs) {
      if (skippedDepth > 0) {
        skippedDepth++;
        return;
      }
      const element: OpenElement = {
        discarded: !ALLOWED_TAGS.has(name),
        hasSrc: false,
        name,
        start: result.length,
      };
      stack.push(element);
      if (element.discarded) {
        if (DISCARDED_WITH_CONTENT_TAGS.has(name)) skippedDepth = 1;
        return;
      }
      const attributes =
        name === "a" && attribs.target === "_blank"
          ? { ...attribs, rel: "noopener noreferrer" }
          : attribs;
      result += `<${name}`;
      for (const [attribute, raw] of Object.entries(attributes)) {
        const value = sanitizeAttribute(name, attribute, raw);
        if (value === undefined) continue;
        if (attribute === "src") element.hasSrc = true;
        if (value !== "")
          result += ` ${attribute}="${escapeText(value).replaceAll('"', "&quot;")}"`;
        else result += attribute === "alt" ? ' alt=""' : ` ${attribute}`;
      }
      result += SELF_CLOSING_TAGS.has(name) ? " />" : ">";
    },
    ontext(text) {
      if (skippedDepth === 0) result += escapeText(text);
    },
  });
  parser.write(html);
  parser.end();
  return result;
}
