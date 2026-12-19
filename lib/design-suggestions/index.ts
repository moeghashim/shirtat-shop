/**
 * Arabic calligraphy design suggestions for owner review.
 * Phrase-first: Picasso proposes a phrase, Moe approves or declines, then artwork is generated.
 */

export const DESIGN_SUGGESTION_APPROVAL_STATUSES = ["pending", "approved", "declined"] as const;
export type DesignSuggestionApprovalStatus = (typeof DESIGN_SUGGESTION_APPROVAL_STATUSES)[number];

/** @deprecated Use DESIGN_SUGGESTION_APPROVAL_STATUSES. */
export const DESIGN_SUGGESTION_STATUSES = DESIGN_SUGGESTION_APPROVAL_STATUSES;
/** @deprecated Use DesignSuggestionApprovalStatus. */
export type DesignSuggestionStatus = DesignSuggestionApprovalStatus;

export const DESIGN_SUGGESTION_DESIGN_STATUSES = ["phrase_only", "generated", "published"] as const;
export type DesignSuggestionDesignStatus = (typeof DESIGN_SUGGESTION_DESIGN_STATUSES)[number];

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
  "classical",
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
  approvalStatus: DesignSuggestionApprovalStatus;
  category: DesignSuggestionCategory;
  createdAt: string;
  description: string;
  designStatus: DesignSuggestionDesignStatus;
  dialect: DesignSuggestionDialect;
  /** Optional note from Moe so Picasso learns likes and dislikes. */
  feedback: string | null;
  id: string;
  /** Public path (/design-suggestions/…), http(s) URL, or private blob under uploads/design-suggestions/. */
  imageUrl: string | null;
  phraseAr: string;
  phraseEn: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  source: DesignSuggestionSource;
  /** Full arabicdesign.ai (or other) design page when artwork exists. */
  sourceUrl: string | null;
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
  approvalStatus?: DesignSuggestionApprovalStatus;
  category?: DesignSuggestionCategory;
  designStatus?: DesignSuggestionDesignStatus;
  dialect?: DesignSuggestionDialect;
}

export function isDesignSuggestionApprovalStatus(
  value: string,
): value is DesignSuggestionApprovalStatus {
  return (DESIGN_SUGGESTION_APPROVAL_STATUSES as readonly string[]).includes(value);
}

/** Default owner queue hides declined rows; an explicit approval filter still returns that status. */
export function suggestionsForApprovalView<
  T extends { approvalStatus: DesignSuggestionApprovalStatus },
>(items: readonly T[], approvalStatus?: DesignSuggestionApprovalStatus): T[] {
  if (approvalStatus) return items.filter((item) => item.approvalStatus === approvalStatus);
  return items.filter((item) => item.approvalStatus !== "declined");
}

/** @deprecated Use isDesignSuggestionApprovalStatus. */
export const isDesignSuggestionStatus = isDesignSuggestionApprovalStatus;

export function isDesignSuggestionDesignStatus(
  value: string,
): value is DesignSuggestionDesignStatus {
  return (DESIGN_SUGGESTION_DESIGN_STATUSES as readonly string[]).includes(value);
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
    classical: { ar: "فصحى", en: "Classical Arabic" },
    egyptian: { ar: "مصري", en: "Egyptian" },
    gulf: { ar: "خليجي", en: "Gulf" },
    levantine: { ar: "شامي", en: "Levantine" },
    moroccan: { ar: "مغربي", en: "Moroccan" },
    "pan-arab": { ar: "عربي عام", en: "Pan-Arab" },
    syrian: { ar: "سوري", en: "Syrian" },
  };
  return labels[dialect][locale];
}

export function designStatusLabel(
  status: DesignSuggestionDesignStatus,
  locale: "ar" | "en",
): string {
  const labels: Record<DesignSuggestionDesignStatus, { ar: string; en: string }> = {
    generated: { ar: "مولَّد", en: "Generated" },
    phrase_only: { ar: "عبارة فقط", en: "Phrase only" },
    published: { ar: "منشور", en: "Published" },
  };
  return labels[status][locale];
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

/** Accepts current records and an older `status`/`feedbackNote` shape from early blobs. */
export function normalizeSuggestion(raw: Record<string, unknown>): DesignSuggestion | null {
  const id = typeof raw.id === "string" ? raw.id : "";
  if (!isSuggestionId(id)) return null;
  const approval =
    typeof raw.approvalStatus === "string" && isDesignSuggestionApprovalStatus(raw.approvalStatus)
      ? raw.approvalStatus
      : typeof raw.status === "string" && isDesignSuggestionApprovalStatus(raw.status)
        ? raw.status
        : null;
  const design =
    typeof raw.designStatus === "string" && isDesignSuggestionDesignStatus(raw.designStatus)
      ? raw.designStatus
      : raw.imageUrl || raw.sourceUrl
        ? "generated"
        : "phrase_only";
  const category = typeof raw.category === "string" ? raw.category : "";
  const dialect = typeof raw.dialect === "string" ? raw.dialect : "";
  if (!approval || !isDesignSuggestionCategory(category) || !isDesignSuggestionDialect(dialect)) {
    return null;
  }
  const feedback =
    typeof raw.feedback === "string"
      ? raw.feedback
      : typeof raw.feedbackNote === "string"
        ? raw.feedbackNote
        : null;
  return {
    approvalStatus: approval,
    category,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : new Date(0).toISOString(),
    description: typeof raw.description === "string" ? raw.description : "",
    designStatus: design,
    dialect,
    feedback: feedback || null,
    id,
    imageUrl: typeof raw.imageUrl === "string" ? raw.imageUrl : null,
    phraseAr: typeof raw.phraseAr === "string" ? raw.phraseAr : "",
    phraseEn: typeof raw.phraseEn === "string" ? raw.phraseEn : "",
    reviewedAt: typeof raw.reviewedAt === "string" ? raw.reviewedAt : null,
    reviewedBy: typeof raw.reviewedBy === "string" ? raw.reviewedBy : null,
    source: typeof raw.source === "string" ? raw.source : "phrase-suggestion",
    sourceUrl: typeof raw.sourceUrl === "string" ? raw.sourceUrl : null,
    style: typeof raw.style === "string" ? raw.style : null,
    title: typeof raw.title === "string" ? raw.title : null,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : new Date(0).toISOString(),
  };
}
