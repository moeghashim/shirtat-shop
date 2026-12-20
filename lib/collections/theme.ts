import type { Locale } from "@/lib/i18n";
import type { ProductCard } from "@/lib/product/types";

export const CULTURES_HANDLE = "cultures";
export const EGYPTIAN_HANDLE = "egyptian";
export const OCCASIONS_HANDLE = "occasions";

export const CULTURE_IDS = ["egyptian", "levantine", "pan-arab", "syrian"] as const;
export type CultureId = (typeof CULTURE_IDS)[number];

export const OCCASION_IDS = [
  "birthday",
  "eid",
  "engagement",
  "graduation",
  "ramadan",
  "wedding",
] as const;
export type OccasionId = (typeof OCCASION_IDS)[number];

export interface ThemeFacetValue {
  count: number;
  href: string;
  id: string;
  labelAr: string;
  labelEn: string;
}

const CULTURE_LABELS: Record<CultureId, { labelAr: string; labelEn: string }> = {
  egyptian: { labelAr: "مصرية", labelEn: "Egyptian" },
  levantine: { labelAr: "شامية", labelEn: "Levantine" },
  "pan-arab": { labelAr: "عربية عامة", labelEn: "Pan-Arab" },
  syrian: { labelAr: "سورية", labelEn: "Syrian" },
};

const OCCASION_LABELS: Record<OccasionId, { labelAr: string; labelEn: string }> = {
  birthday: { labelAr: "عيد ميلاد", labelEn: "Birthday" },
  eid: { labelAr: "العيد", labelEn: "Eid" },
  engagement: { labelAr: "خطوبة", labelEn: "Engagement" },
  graduation: { labelAr: "تخرّج", labelEn: "Graduation" },
  ramadan: { labelAr: "رمضان", labelEn: "Ramadan" },
  wedding: { labelAr: "زفاف", labelEn: "Wedding" },
};

const CULTURE_KEYWORDS: Record<CultureId, readonly string[]> = {
  egyptian: [
    "egypt",
    "egyptian",
    "masr",
    "مصر",
    "مصري",
    "مصرية",
    "إمبارح",
    "امبارح",
    "تتفرمت",
    "القرش الأبيض",
    "el ersh",
    "el-ersh",
    "factory reset",
    "factory-reset",
    "enta mehtag",
    "enta-mehtag",
    "لاحظ إن",
    "lahez",
    "kalamak garh",
    "kalamak-garh",
  ],
  levantine: [
    "levantine",
    "levant",
    "شامي",
    "شامية",
    "يللي",
    "yalli",
    "لبنان",
    "lebanon",
    "lebanese",
  ],
  "pan-arab": [],
  syrian: ["syria", "syrian", "سوريا", "سورية", "حلب", "aleppo", "halab", "suriyya"],
};

const OCCASION_KEYWORDS: Record<OccasionId, readonly string[]> = {
  birthday: ["birthday", "ميلاد"],
  eid: ["eid", "العيد", "عيد مبارك", "eid mubarak"],
  engagement: ["engagement", "خطوبة", "خطوبه", "laylat al-omr", "laylat-al-omr", "ليلة العمر"],
  graduation: ["graduation", "تخرج", "تخرّج"],
  ramadan: ["ramadan", "رمضان"],
  wedding: ["wedding", "عرس", "زفاف"],
};

export function isCultureId(value: string): value is CultureId {
  return (CULTURE_IDS as readonly string[]).includes(value);
}

export function isOccasionId(value: string): value is OccasionId {
  return (OCCASION_IDS as readonly string[]).includes(value);
}

export function isVirtualCollection(handle: string): boolean {
  return handle === EGYPTIAN_HANDLE;
}

export function themeFilterParam(handle: string): "culture" | "occasion" | undefined {
  if (handle === CULTURES_HANDLE) return "culture";
  if (handle === OCCASIONS_HANDLE) return "occasion";
  return undefined;
}

export function readThemeFilter(
  handle: string,
  search: string | URLSearchParams,
): string | undefined {
  const param = themeFilterParam(handle);
  if (!param) return undefined;
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const value = params.get(param)?.trim().toLowerCase();
  if (!value) return undefined;
  if (param === "culture") return isCultureId(value) ? value : value;
  return isOccasionId(value) ? value : value;
}

export function cultureLabel(id: CultureId, locale: Locale): string {
  return locale === "ar" ? CULTURE_LABELS[id].labelAr : CULTURE_LABELS[id].labelEn;
}

export function occasionLabel(id: OccasionId, locale: Locale): string {
  return locale === "ar" ? OCCASION_LABELS[id].labelAr : OCCASION_LABELS[id].labelEn;
}

function haystack(product: Pick<ProductCard, "handle" | "title">, tags: readonly string[] = []) {
  return ` ${product.handle} ${product.title} ${tags.join(" ")} `.toLowerCase();
}

function taggedIds(tags: readonly string[], prefix: string): string[] {
  return tags
    .filter((tag) => tag.toLowerCase().startsWith(prefix))
    .map((tag) => tag.slice(prefix.length).toLowerCase());
}

function matchesKeywords(text: string, keywords: readonly string[]): boolean {
  return keywords.some((keyword) => text.includes(keyword.toLowerCase()));
}

export function productCultures(
  product: Pick<ProductCard, "handle" | "title">,
  tags: readonly string[] = [],
): CultureId[] {
  const tagged = taggedIds(tags, "culture:").filter(isCultureId);
  const dialect = taggedIds(tags, "dialect:").flatMap((id) => {
    if (id === "egyptian") return ["egyptian"] as const;
    if (id === "syrian") return ["syrian", "levantine"] as const;
    if (id === "levantine") return ["levantine"] as const;
    if (id === "pan-arab" || id === "classical") return ["pan-arab"] as const;
    return [];
  });
  const text = haystack(product, tags);
  const matched = CULTURE_IDS.filter(
    (id) => id !== "pan-arab" && matchesKeywords(text, CULTURE_KEYWORDS[id]),
  );
  const cultures = [...new Set([...tagged, ...dialect, ...matched])];
  if (cultures.includes("syrian") && !cultures.includes("levantine")) cultures.push("levantine");
  return cultures.length > 0 ? cultures : ["pan-arab"];
}

export function productOccasions(
  product: Pick<ProductCard, "handle" | "title">,
  tags: readonly string[] = [],
): OccasionId[] {
  const tagged = taggedIds(tags, "occasion:").filter(isOccasionId);
  const text = haystack(product, tags);
  const matched = OCCASION_IDS.filter((id) => matchesKeywords(text, OCCASION_KEYWORDS[id]));
  return [...new Set([...tagged, ...matched])];
}

export function productMatchesCulture(
  product: Pick<ProductCard, "handle" | "title">,
  culture: string,
  tags: readonly string[] = [],
): boolean {
  return isCultureId(culture) && productCultures(product, tags).includes(culture);
}

export function productMatchesOccasion(
  product: Pick<ProductCard, "handle" | "title">,
  occasion: string,
  tags: readonly string[] = [],
): boolean {
  return isOccasionId(occasion) && productOccasions(product, tags).includes(occasion);
}

export function cultureFacets(products: ProductCard[]): ThemeFacetValue[] {
  return CULTURE_IDS.flatMap((id) => {
    const count = products.filter((product) => productMatchesCulture(product, id)).length;
    if (count === 0) return [];
    return [
      {
        count,
        href:
          id === "egyptian"
            ? `/collections/${EGYPTIAN_HANDLE}`
            : `/collections/${CULTURES_HANDLE}?culture=${id}`,
        id,
        ...CULTURE_LABELS[id],
      },
    ];
  });
}

export function occasionFacets(products: ProductCard[]): ThemeFacetValue[] {
  return OCCASION_IDS.map((id) => ({
    count: products.filter((product) => productMatchesOccasion(product, id)).length,
    href: `/collections/${OCCASIONS_HANDLE}?occasion=${id}`,
    id,
    ...OCCASION_LABELS[id],
  }));
}

export function themePageCursor(offset: number): string {
  return `theme:${offset}`;
}

export function themePageOffset(cursor: string | undefined): number {
  if (!cursor?.startsWith("theme:")) return 0;
  const offset = Number.parseInt(cursor.slice("theme:".length), 10);
  return Number.isFinite(offset) && offset > 0 ? offset : 0;
}
