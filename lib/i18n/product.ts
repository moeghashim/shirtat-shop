import type { Locale } from "./index";

/**
 * Arabic presentation of Shopify product data. Titles follow "English name (Arabic phrase) Type"; the
 * Arabic page shows "Type «Arabic phrase»" and falls back to the Shopify text for anything unknown.
 */
const TYPE_AR: Record<string, string> = {
  "Baby Bodysuit": "بدلة بودي للرضّع",
  Beanie: "طاقية",
  "Boxy Fleece Hoodie": "هودي فليس بقصّة واسعة",
  "Camo Panel Hoodie": "هودي بألواح تمويه",
  Cap: "قبعة",
  "Cuffed beanie": "قبعة صوفية بحافة",
  "Dad cap": "قبعة كاب",
  "Heavyweight Hoodie": "هودي ثقيل",
  Hoodie: "هودي",
  Jacket: "جاكيت",
  "Kids T-Shirt": "تيشيرت أطفال",
  "Kids T-shirt": "تيشيرت أطفال",
  "Mock-Neck Sweatshirt": "سويتشيرت بياقة عالية",
  Mug: "كوب",
  "Snow-Wash Hoodie": "هودي بغسلة ثلجية",
  Sticker: "ملصق",
  Sweatshirt: "سويتشيرت",
  "T-Shirt": "تيشيرت",
  "T-shirt": "تيشيرت",
  "Topstitch Hoodie": "هودي بخياطة علوية",
  "Tote bag": "حقيبة قماشية",
  "Track Jacket": "جاكيت رياضي",
};

const TITLE_PATTERN = /^(.*?)\s*\(([^)]+)\)\s*(.*)$/;

export function localizeProductTitle(title: string, locale: Locale): string {
  if (locale !== "ar") return title;
  const match = title.match(TITLE_PATTERN);
  if (!match) return title;
  const phrase = match[2]!.trim();
  const type = match[3]!.trim();
  if (!type) return phrase;
  const typeAr = TYPE_AR[type];
  return typeAr ? `${typeAr} «${phrase}»` : title;
}

const OPTION_NAME_AR: Record<string, string> = {
  Color: "اللون",
  Fit: "القصّة",
  Size: "المقاس",
  "Ships to": "الشحن إلى",
};

const COLOR_AR: Record<string, string> = {
  "Army Green with Khaki Camo": "أخضر عسكري بنقشة كاكي",
  "Athletic Heather": "رمادي مُبرقش",
  Apricot: "مشمشي",
  Black: "أسود",
  "Coffee with Khaki Camo": "بنّي قهوة بنقشة كاكي",
  Cream: "كريمي",
  "Cream Apricot": "مشمشي كريمي",
  "Dark Chocolate": "بني داكن",
  "Flower Gray": "رمادي زهري",
  Heather: "رمادي مُبرقش",
  "Light Blue": "أزرق فاتح",
  "Light Gray": "رمادي فاتح",
  Maroon: "عنابي",
  "Mild Apricot": "مشمشي هادئ",
  Natural: "طبيعي",
  Navy: "كحلي",
  "Oat Gray": "رمادي شوفاني",
  Olive: "زيتي",
  Sand: "رملي",
  "Sand Dune": "رملي",
  "Sky Blue": "أزرق سماوي",
  "Soft Cream": "كريمي",
  "Sport Grey": "رمادي فاتح",
  Stone: "حجري",
  White: "أبيض",
  "White paper": "ورق أبيض",
};

const SIZE_AR: Record<string, string> = {
  "11oz": "11 أونصة",
  "12M": "12 شهرًا",
  "15oz": "15 أونصة",
  "18M": "18 شهرًا",
  '2" × 2"': "2 × 2 إنش",
  "24M": "24 شهرًا",
  '3" × 3"': "3 × 3 إنش",
  '4" × 4"': "4 × 4 إنش",
  "6M": "6 أشهر",
  '6" × 6"': "6 × 6 إنش",
  "NB (0-3M)": "حديث الولادة (0–3 أشهر)",
  "One size": "مقاس واحد",
};

const REGION_AR: Record<string, string> = {
  "Europe & UK": "أوروبا والمملكة المتحدة",
  "United States": "الولايات المتحدة",
};

const FIT_AR: Record<string, string> = { "Men's": "رجالي", "Women's": "نسائي", Unisex: "للجنسين" };

export function localizeOptionName(name: string, locale: Locale): string {
  return locale === "ar" ? (OPTION_NAME_AR[name] ?? name) : name;
}

export function localizeOptionValue(optionName: string, value: string, locale: Locale): string {
  if (locale !== "ar") return value;
  if (optionName === "Color") return COLOR_AR[value] ?? value;
  if (optionName === "Size") return SIZE_AR[value] ?? value;
  if (optionName === "Ships to") return REGION_AR[value] ?? value;
  if (optionName === "Fit") return FIT_AR[value] ?? value;
  return value;
}

/** Colour names for places that only know the value (swatch labels, cart variants). */
export function localizeAnyOptionValue(value: string, locale: Locale): string {
  if (locale !== "ar") return value;
  return COLOR_AR[value] ?? SIZE_AR[value] ?? REGION_AR[value] ?? FIT_AR[value] ?? value;
}

function productImageKind(altText: string): "detail" | "model" | "product" {
  if (/^AI-generated model/i.test(altText)) return "model";
  if (/\b(artwork|calligraphy|design)\b/i.test(altText)) return "detail";
  return "product";
}

/** Alt text in the page language, from the product title, garment type and colour. */
export function describeProductImage({
  altText = "",
  color,
  locale,
  title,
}: {
  altText?: string;
  color?: string;
  locale: Locale;
  title: string;
}): string {
  const kind = productImageKind(altText);
  const name = localizeProductTitle(title, locale).trim();
  const colorName = color ? localizeAnyOptionValue(color, locale) : "";
  if (locale === "ar") {
    const base = colorName ? `${name} باللون ${colorName}` : name;
    const mark = /خط/.test(name) ? "" : "، خط عربي";
    if (kind === "model") return `${base}، على عارض${mark}`;
    if (kind === "detail") return `${base}، تفاصيل التصميم${mark}`;
    return `${base}${mark}`;
  }
  const base = colorName ? `${name} in ${colorName}` : name;
  const calligraphy = /arabic calligraphy/i.test(name) ? "" : ", Arabic calligraphy";
  if (kind === "model") return `${base}, worn by a model${calligraphy}`;
  if (kind === "detail") return `${base}, design detail${calligraphy}`;
  return `${base}${calligraphy}`;
}

/** English sentences that appear in product descriptions next to the Arabic paragraph. */
const SENTENCE_AR: Record<string, string> = {
  "Design by Shirtat.": "تصميم شيرتات.",
  "Essential Cotton T-Shirt, 100% cotton, 260 gsm, loose fit.":
    "تيشيرت Essential من القطن 100%، بوزن 260 غرامًا للمتر المربع وقصّة واسعة.",
  "Essential Fleece Mock-Neck Crew Sweatshirt.": "سويتشيرت فليس Essential بياقة عالية.",
  "Essential Heavyweight Hoodie.": "هودي Essential ثقيل الوزن.",
  "Essential Oversized Boxy-Fit Fleece Hoodie.": "هودي فليس Essential واسع بقصّة صندوقية.",
  "Kids size: Bella+Canvas 3001Y Youth Jersey Tee, 100% combed ring-spun cotton (Heather colours are cotton blends).":
    "مقاسات الأطفال: تيشيرت Bella+Canvas 3001Y Youth Jersey من القطن الممشّط المغزول 100% (ألوان هيذر من خليط قطني).",
  "Baby size: Rabbit Skins 4424 Infant Fine Jersey Bodysuit, 100% combed ring-spun cotton (Heather colours are cotton blends).":
    "مقاسات الرضّع: بدلة Rabbit Skins 4424 Infant Fine Jersey من القطن الممشّط المغزول 100% (ألوان هيذر من خليط قطني).",
  "Snow-Wash Fleece Oversize Hoodie.": "هودي فليس واسع بغسلة ثلجية.",
  "Unisex Boxy Camo Paneled Hoodie (cream ink version for the dark garment).":
    "هودي صندوقي للجنسين بألواح تمويه (نسخة بحبر كريمي للقطعة الداكنة).",
  "Unisex Boxy Heavyweight Topstitch Hoodie.": "هودي ثقيل للجنسين بقصّة صندوقية وخياطة علوية.",
  "Unisex Color-Block Track Jacket (design printed on the back because of the front zip).":
    "جاكيت رياضي للجنسين بألوان متقابلة (يُطبع التصميم على الظهر بسبب السحّاب الأمامي).",
};

const ARABIC_LETTER = /[\u0600-\u06FF]/;
const PARAGRAPH = /<p\b[^>]*>[\s\S]*?<\/p>/g;

function plain(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

// oxlint-disable-next-line eslint/no-misleading-character-class -- these code points are the diacritics arabicKey strips
const ARABIC_MARKS = /[\u0640\u064B-\u065F\u0670\u06D6-\u06ED]/g;

function arabicKey(value: string): string {
  return value.replace(ARABIC_MARKS, "").replace(/\s+/g, " ").trim();
}

// The Arabic paragraph leads with the phrase in bold, then a line break, then the same phrase in guillemets.
// Stripping the break glues the two into one doubled word, so the lead is dropped when they are the same phrase.
export function dedupeDescriptionHtml(html: string): string {
  return html.replace(
    /<strong>([^<]+)<\/strong>\s*(?:<br\s*\/?>\s*)?«([^»]*)»/gi,
    (full, lead: string, quoted: string) =>
      arabicKey(lead) === arabicKey(quoted) ? `«${quoted}»` : full,
  );
}

const SCRIPTS = [
  {
    ar: "الكوفي",
    en: "Kufic",
    id: "kufic",
    pattern: /kufic|كوفي/i,
    queryAr: "كوفي",
    queryEn: "Kufic",
  },
  {
    ar: "الثلث",
    en: "Thuluth",
    id: "thuluth",
    pattern: /thuluth|الثلث/i,
    queryAr: "الثلث",
    queryEn: "Thuluth",
  },
  {
    ar: "الديواني",
    en: "Diwani",
    id: "diwani",
    pattern: /diwani|ديواني/i,
    queryAr: "ديواني",
    queryEn: "Diwani",
  },
] as const;

export type ProductScript = (typeof SCRIPTS)[number];

export function detectProductScript(text: string): ProductScript | undefined {
  return SCRIPTS.find((script) => script.pattern.test(text));
}

const GARMENT_KEYS = Object.keys(TYPE_AR).sort((a, b) => b.length - a.length || a.localeCompare(b));

function canonicalGarment(value: string): string | undefined {
  const trimmed = value.trim();
  return GARMENT_KEYS.find((key) => key.toLowerCase() === trimmed.toLowerCase());
}

function garmentEn(garment: string): string {
  return /^t-shirt$/i.test(garment) ? "T-Shirt" : garment;
}

function designName(before: string): string {
  const name = before.split(/\s+[–—]\s+|\s+-\s+/)[0]?.trim() ?? "";
  return name || before.trim();
}

export interface ParsedProductTitle {
  design: string;
  garment: string;
  phrase?: string;
}

export function parseProductTitle(title: string): ParsedProductTitle | undefined {
  const paren = title.match(/^(.*?)\s*\(([^)]+)\)\s*(.+)$/);
  if (paren && ARABIC_LETTER.test(paren[2] ?? "")) {
    const garment = canonicalGarment(paren[3] ?? "");
    const design = designName(paren[1] ?? "");
    if (garment && design) return { design, garment, phrase: paren[2]!.trim() };
  }
  const trimmed = title.trim();
  for (const garment of GARMENT_KEYS) {
    const escaped = garment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = trimmed.match(new RegExp(`^(.*)\\s+${escaped}$`, "i"));
    // Keep dash-separated style suffixes (e.g. "Custom Arabic Name – Mexican Floral").
    const design = match?.[1]?.trim();
    if (design) return { design, garment };
  }
  return undefined;
}

export function productHeading(title: string, scriptSource: string, locale: Locale): string {
  const parsed = parseProductTitle(title);
  if (!parsed) return localizeProductTitle(title, locale);
  const script = detectProductScript(scriptSource);
  const calligraphy =
    (Boolean(script) || Boolean(parsed.phrase) || /calligraphy|خط/i.test(scriptSource)) &&
    !/arabic calligraphy/i.test(title);
  if (locale === "ar") {
    const typeAr = TYPE_AR[parsed.garment];
    if (!typeAr) return localizeProductTitle(title, locale);
    if (parsed.phrase) {
      const scriptPart = script ? ` بالخط ${script.ar}` : " بالخط العربي";
      return `${typeAr} «${parsed.phrase}»${scriptPart}`;
    }
    return `${typeAr} ${parsed.design}`;
  }
  // Without an Arabic phrase, keep the Shopify title so style suffixes stay intact.
  if (!parsed.phrase) return title.trim();
  const lead = `${parsed.design} (${parsed.phrase})`;
  const tail = [
    script?.en,
    calligraphy ? "Arabic Calligraphy" : undefined,
    garmentEn(parsed.garment),
  ]
    .filter(Boolean)
    .join(" ");
  return `${lead} ${tail}`.replace(/\s+/g, " ").trim();
}

const TITLE_MAX = 60;
const META_MIN = 70;
const META_MAX = 155;

function clipAtWord(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max + 1);
  const breakAt = Math.max(
    slice.lastIndexOf(" "),
    slice.lastIndexOf("،"),
    slice.lastIndexOf(","),
    slice.lastIndexOf("."),
  );
  const clipped = (
    breakAt >= Math.min(40, max - 10) ? slice.slice(0, breakAt) : clean.slice(0, max)
  )
    .trim()
    .replace(/[.,;:،\-–—]+$/u, "");
  return clipped.replace(/\s+(a|an|and|for|in|of|on|or|the|to|with)$/i, "").trim();
}

const HANDLE_GARMENT: Record<string, string> = {
  "baby-bodysuit": "Baby Bodysuit",
  beanie: "Beanie",
  cap: "Cap",
  "embroidered-t-shirt": "Embroidered T-Shirt",
  "full-zip-boxy-hoodie": "Full-Zip Boxy Hoodie",
  "garment-dyed-embroidered-t-shirt": "Garment-Dyed Embroidered T-Shirt",
  hoodie: "Hoodie",
  "kids-t-shirt": "Kids T-Shirt",
  "mineral-wash-boxy-t-shirt": "Mineral Wash Boxy T-Shirt",
  mug: "Mug",
  "premium-thermal-hoodie": "Premium Thermal Hoodie",
  sticker: "Sticker",
  sweatshirt: "Sweatshirt",
  "t-shirt": "T-Shirt",
  "tote-bag": "Tote bag",
  "track-jacket": "Track Jacket",
  "zip-hoodie": "Zip hoodie",
};

const ITEM_TYPE_AR: Record<string, string> = {
  ...TYPE_AR,
  "Embroidered Cap": "قبعة مطرّزة",
  "Embroidered T-Shirt": "تيشيرت مطرّز",
  "Full-Zip Boxy Hoodie": "هودي بسحّاب كامل",
  "Garment-Dyed Embroidered T-Shirt": "تيشيرت مصبوغ مطرّز",
  "Garment-Dyed T-Shirt": "تيشيرت مصبوغ",
  "Mineral Wash Boxy T-Shirt": "تيشيرت مغسول بقصّة واسعة",
  "Premium Thermal Hoodie": "هودي حراري",
  "Zip hoodie": "هودي بسحّاب",
};

const ITEM_TYPE_KEYS = Object.keys(ITEM_TYPE_AR).sort(
  (a, b) => b.length - a.length || a.localeCompare(b),
);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function garmentFromHandle(handle: string): string | undefined {
  const keys = Object.keys(HANDLE_GARMENT).sort((a, b) => b.length - a.length);
  const match = keys.find((key) => handle === key || handle.includes(`-${key}`));
  return match ? HANDLE_GARMENT[match] : undefined;
}

function itemTypeFromTitle(title: string): string | undefined {
  const cleaned = title
    .replace(/\s+[—–]\s+[^—–]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
  for (const key of ITEM_TYPE_KEYS) {
    const match = cleaned.match(new RegExp(`(?:^|\\s)(${escapeRegExp(key)})$`, "i"));
    if (match?.[1]) return match[1];
  }
  const leading = ITEM_TYPE_KEYS.find((key) => {
    const ar = ITEM_TYPE_AR[key];
    return cleaned === ar || cleaned.startsWith(`${ar} `);
  });
  return leading;
}

function moreSpecificType(titleType: string | undefined, handleType: string | undefined) {
  if (!titleType) return handleType;
  if (!handleType) return titleType;
  return handleType.length > titleType.length ? handleType : titleType;
}

function garmentLabel(title: string, locale: Locale, handle?: string): string | undefined {
  const specific = moreSpecificType(
    itemTypeFromTitle(title),
    handle ? garmentFromHandle(handle) : undefined,
  );
  const parsed = parseProductTitle(title);
  const garment = specific ?? parsed?.garment;
  if (!garment) {
    for (const key of GARMENT_KEYS) {
      if (new RegExp(`${escapeRegExp(key)}$`, "i").test(title.trim())) {
        return locale === "ar" ? (TYPE_AR[key] ?? key) : garmentEn(key);
      }
    }
    return undefined;
  }
  if (locale === "ar") return ITEM_TYPE_AR[garment] ?? TYPE_AR[garment] ?? garment;
  return garmentEn(garment);
}

export function productDocumentTitle(heading: string, locale: Locale): string {
  const brand = locale === "ar" ? "شيرتات" : "Shirtat";
  let core = heading.replace(/\s+/g, " ").trim();
  const brandSuffix = new RegExp(`\\s*\\|\\s*(?:${brand}|Shirtat|شيرتات)\\s*$`, "i");
  core = core.replace(brandSuffix, "").trim();
  const full = () => `${core} | ${brand}`;
  if (full().length <= TITLE_MAX) return full();
  core = core
    .replace(/\s+Arabic Calligraphy\b/gi, "")
    .replace(/\s+بالخط العربي/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (full().length <= TITLE_MAX) return full();
  if (core.includes("|")) {
    const [lead, rest] = core.split("|").map((part) => part.trim());
    const garment = rest
      ? GARMENT_KEYS.find((key) => new RegExp(`${key}$`, "i").test(rest))
      : undefined;
    core = [lead, garment ? garmentEn(garment) : undefined].filter(Boolean).join(" ");
  }
  if (full().length <= TITLE_MAX) return full();
  core = core
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (full().length <= TITLE_MAX) return full();
  core = clipAtWord(core, TITLE_MAX - brand.length - 3);
  return full();
}

/** Search snippet: unique per garment, kept between 70 and 155 characters. */
export function productMetaDescription(input: {
  description: string;
  handle?: string;
  locale: Locale;
  title: string;
}): string {
  const garment = garmentLabel(input.title, input.locale, input.handle);
  let text = input.description.replace(/\s+/g, " ").trim();
  const arabicLetters = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latinLetters = text.match(/[A-Za-z]/g)?.length ?? 0;
  const mostlyEnglish = latinLetters > arabicLetters;

  if (!text) {
    text =
      input.locale === "ar"
        ? `${input.title}. قطعة بالخط العربي من شيرتات، تُطبع بعد الطلب.`
        : `${input.title}. Arabic calligraphy from Shirtat, printed after you order.`;
  } else if (input.locale === "ar" && mostlyEnglish) {
    const lead = garment ? `${garment} من شيرتات.` : "قطعة من شيرتات.";
    text = `${lead} ${text}`;
  }

  if (garment) {
    const lead = input.locale === "ar" ? `${garment}.` : `${garment}:`;
    const framed = input.locale === "ar" ? `${garment} من شيرتات.` : lead;
    if (!text.startsWith(lead) && !text.startsWith(framed) && !text.startsWith(garment)) {
      text = input.locale === "ar" ? `${garment}. ${text}` : `${garment}: ${text}`;
    }
  }

  if (text.length < META_MIN) {
    const pad =
      input.locale === "ar"
        ? " تُطبع القطعة بعد الطلب، والسعر الحالي مكتوب في صفحة المنتج."
        : " Printed after you order. The current price is on this product page.";
    text = `${text.replace(/[.。]?$/u, "")}.${pad}`.replace(/\.\s*\./g, ".");
  }

  return clipAtWord(text, META_MAX);
}

function translateEnglishParagraph(text: string): string | null {
  if (text === "Order it from the design page.") {
    return `<p>اطلبه من <a href="/design">صفحة التصميم</a>.</p>`;
  }
  const sentences = text.split(/(?<=\.)\s+/);
  const translated = sentences.map((s) => SENTENCE_AR[s]);
  return translated.every(Boolean) ? `<p>${translated.join(" ")}</p>` : null;
}

/**
 * Arabic product description: keep the Arabic paragraph, translate known English boilerplate, and
 * drop the English paragraph that the Arabic one already says.
 */
export function localizeDescriptionHtml(html: string, locale: Locale): string {
  const normalized = dedupeDescriptionHtml(html);
  if (locale !== "ar" || !normalized) return normalized;
  const paragraphs = normalized.match(PARAGRAPH);
  if (!paragraphs) return normalized;
  const hasArabic = paragraphs.some((p) => ARABIC_LETTER.test(plain(p)));
  if (!hasArabic) return normalized;
  return paragraphs
    .flatMap((p) => {
      const text = plain(p);
      if (ARABIC_LETTER.test(text)) return [p];
      const translated = translateEnglishParagraph(text);
      return translated ? [translated] : [];
    })
    .join("\n");
}

export function localizeDescriptionText(html: string, locale: Locale): string {
  return plain(localizeDescriptionHtml(html, locale));
}

type CommerceLanguage = { language: string };

function localeOf(commerce: CommerceLanguage): Locale {
  return commerce.language === "AR" ? "ar" : "en";
}

/** Product cards for the current commerce language (titles only). */
export function localizeCard<T extends { title: string }>(card: T, commerce: CommerceLanguage): T {
  const locale = localeOf(commerce);
  return locale === "ar" ? { ...card, title: localizeProductTitle(card.title, locale) } : card;
}

export function localizeDetails<
  T extends {
    description: string;
    descriptionHtml: string;
    seo: { description?: string | null; title?: string | null };
    title: string;
  },
>(details: T, commerce: CommerceLanguage): T {
  const locale = localeOf(commerce);
  const descriptionHtml = localizeDescriptionHtml(details.descriptionHtml, locale);
  const scriptSource = plain(dedupeDescriptionHtml(details.descriptionHtml));
  const description = plain(descriptionHtml) || details.description;
  const title = productHeading(details.title, scriptSource, locale);
  return {
    ...details,
    description,
    descriptionHtml,
    seo: { ...details.seo, description, title },
    title,
  };
}
