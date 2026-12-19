/**
 * Arabic calligraphy design suggestions for owner review.
 * Phrases and generated artwork land here before they become products.
 */

export const DESIGN_SUGGESTION_STATUSES = ["pending", "approved", "declined"] as const;
export type DesignSuggestionStatus = (typeof DESIGN_SUGGESTION_STATUSES)[number];

export const DESIGN_SUGGESTION_CATEGORIES = [
  "baby",
  "cultures",
  "humor",
  "islamic-t-shirts",
  "kids",
  "occasions",
  "poetry",
  "politics",
] as const;
export type DesignSuggestionCategory = (typeof DESIGN_SUGGESTION_CATEGORIES)[number];

export const DESIGN_SUGGESTION_DIALECTS = [
  "egyptian",
  "gulf",
  "levantine",
  "moroccan",
  "pan-arab",
  "syrian",
] as const;
export type DesignSuggestionDialect = (typeof DESIGN_SUGGESTION_DIALECTS)[number];

export const DESIGN_SUGGESTION_SOURCES = ["arabicdesign.ai", "phrase-suggestion"] as const;
export type DesignSuggestionSource = (typeof DESIGN_SUGGESTION_SOURCES)[number] | string;

export interface DesignSuggestion {
  category: DesignSuggestionCategory;
  createdAt: string;
  description: string;
  dialect: DesignSuggestionDialect;
  feedbackNote: string | null;
  id: string;
  /** Public path (/design-suggestions/…), http(s) URL, or private blob under uploads/design-suggestions/. */
  imageUrl: string | null;
  phraseAr: string;
  phraseEn: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  source: DesignSuggestionSource;
  /** Full arabicdesign.ai (or other) design page when source is a generator. */
  sourceUrl: string | null;
  status: DesignSuggestionStatus;
  /** Calligraphy style label from arabicdesign.ai (Bauhaus, Ateeq, …). */
  style: string | null;
  /** Short English name for the design. */
  title: string | null;
  updatedAt: string;
}

export function isSuggestionId(id: string): boolean {
  return /^[a-z0-9][a-z0-9-]{7,79}$/i.test(id);
}

export function isPublicSuggestionImagePath(value: string): boolean {
  return value.startsWith("/design-suggestions/") && !value.includes("..");
}

export interface DesignSuggestionFilters {
  category?: DesignSuggestionCategory;
  status?: DesignSuggestionStatus;
}

export function isDesignSuggestionStatus(value: string): value is DesignSuggestionStatus {
  return (DESIGN_SUGGESTION_STATUSES as readonly string[]).includes(value);
}

export function isDesignSuggestionCategory(value: string): value is DesignSuggestionCategory {
  return (DESIGN_SUGGESTION_CATEGORIES as readonly string[]).includes(value);
}

export function isDesignSuggestionDialect(value: string): value is DesignSuggestionDialect {
  return (DESIGN_SUGGESTION_DIALECTS as readonly string[]).includes(value);
}

export function categoryLabel(category: DesignSuggestionCategory, locale: "ar" | "en"): string {
  const labels: Record<DesignSuggestionCategory, { ar: string; en: string }> = {
    baby: { ar: "رضّع", en: "Baby" },
    cultures: { ar: "ثقافات", en: "Cultures" },
    humor: { ar: "فكاهة", en: "Humor" },
    "islamic-t-shirts": { ar: "تيشيرتات إسلامية", en: "Islamic T-Shirts" },
    kids: { ar: "أطفال", en: "Kids" },
    occasions: { ar: "مناسبات", en: "Occasions" },
    poetry: { ar: "شعر", en: "Poetry" },
    politics: { ar: "سياسة", en: "Politics" },
  };
  return labels[category][locale];
}

export function dialectLabel(dialect: DesignSuggestionDialect, locale: "ar" | "en"): string {
  const labels: Record<DesignSuggestionDialect, { ar: string; en: string }> = {
    egyptian: { ar: "مصري", en: "Egyptian" },
    gulf: { ar: "خليجي", en: "Gulf" },
    levantine: { ar: "شامي", en: "Levantine" },
    moroccan: { ar: "مغربي", en: "Moroccan" },
    "pan-arab": { ar: "عربي عام", en: "Pan-Arab" },
    syrian: { ar: "سوري", en: "Syrian" },
  };
  return labels[dialect][locale];
}

export function sourceLabel(source: DesignSuggestionSource): string {
  if (source === "phrase-suggestion") return "Phrase suggestion";
  return source;
}

export function isSuggestionImagePath(pathname: string): boolean {
  return pathname.startsWith("uploads/design-suggestions/") && !pathname.includes("..");
}

export function isHttpImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSuggestionImageRef(value: string): boolean {
  return (
    isHttpImageUrl(value) || isPublicSuggestionImagePath(value) || isSuggestionImagePath(value)
  );
}
