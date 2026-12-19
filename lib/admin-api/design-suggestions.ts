import {
  type DesignSuggestion,
  type DesignSuggestionApprovalStatus,
  type DesignSuggestionCategory,
  type DesignSuggestionDesignStatus,
  type DesignSuggestionDialect,
  type DesignSuggestionFilters,
  isDesignSuggestionApprovalStatus,
  isDesignSuggestionCategory,
  isDesignSuggestionDesignStatus,
  isDesignSuggestionDialect,
  isSuggestionImageRef,
  suggestionsForApprovalView,
} from "@/lib/design-suggestions";
import {
  getSuggestion,
  listSuggestions,
  newSuggestionId,
  saveSuggestion,
  uploadSuggestionImage,
} from "@/lib/design-suggestions/store";

import type { AdminActionResult, DesignSuggestionView, DesignSuggestionsView } from "./types";

/**
 * Owner-only design suggestion review. Phrase-first: Picasso proposes a phrase,
 * Moe approves or declines, then artwork attaches as designStatus generated.
 */

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const IMAGE_MAX_BYTES = 4 * 1024 * 1024;

function str(form: FormData, key: string, max = 2000): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function feedbackOf(form: FormData): string | null {
  if (form.has("feedback")) return str(form, "feedback", 2000) || null;
  if (form.has("feedbackNote")) return str(form, "feedbackNote", 2000) || null;
  return null;
}

function ok(code: string, detail?: string): AdminActionResult {
  return detail ? { code, detail, ok: true } : { code, ok: true };
}

function fail(code: string, detail?: string): AdminActionResult {
  return detail ? { code, detail, ok: false } : { code, ok: false };
}

function asView(row: DesignSuggestion): DesignSuggestionView {
  return row;
}

function parseFilters(url: URL): DesignSuggestionFilters {
  const approvalStatus =
    url.searchParams.get("approvalStatus") ?? url.searchParams.get("status") ?? "";
  const designStatus = url.searchParams.get("designStatus") ?? "";
  const category = url.searchParams.get("category") ?? "";
  const dialect = url.searchParams.get("dialect") ?? "";
  return {
    ...(isDesignSuggestionApprovalStatus(approvalStatus) ? { approvalStatus } : {}),
    ...(isDesignSuggestionDesignStatus(designStatus) ? { designStatus } : {}),
    ...(isDesignSuggestionCategory(category) ? { category } : {}),
    ...(isDesignSuggestionDialect(dialect) ? { dialect } : {}),
  };
}

export async function readDesignSuggestionsView(url: URL): Promise<DesignSuggestionsView> {
  try {
    const filters = parseFilters(url);
    const listed = (await listSuggestions(filters)).map(asView);
    const items = suggestionsForApprovalView(listed, filters.approvalStatus);
    const filtered =
      filters.approvalStatus || filters.designStatus || filters.category || filters.dialect;
    const all = filtered ? await listSuggestions() : listed;
    const counts = {
      approved: 0,
      declined: 0,
      generated: 0,
      pending: 0,
      phraseOnly: 0,
      published: 0,
      total: all.length,
    };
    for (const item of all) {
      if (item.approvalStatus === "approved") counts.approved += 1;
      else if (item.approvalStatus === "declined") counts.declined += 1;
      else counts.pending += 1;
      if (item.designStatus === "generated") counts.generated += 1;
      else if (item.designStatus === "published") counts.published += 1;
      else counts.phraseOnly += 1;
    }
    return { counts, items, storeError: false };
  } catch {
    return {
      counts: {
        approved: 0,
        declined: 0,
        generated: 0,
        pending: 0,
        phraseOnly: 0,
        published: 0,
        total: 0,
      },
      items: [],
      storeError: true,
    };
  }
}

async function resolveImage(
  form: FormData,
  suggestionId: string,
): Promise<string | null | undefined> {
  const imageUrl = str(form, "imageUrl", 2000);
  if (imageUrl) {
    if (!isSuggestionImageRef(imageUrl)) return undefined;
    return imageUrl;
  }
  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return null;
  if (!IMAGE_TYPES.has(file.type) || file.size > IMAGE_MAX_BYTES) return undefined;
  const uploaded = await uploadSuggestionImage(suggestionId, file);
  return uploaded.pathname;
}

export async function createDesignSuggestion(form: FormData): Promise<AdminActionResult> {
  const phraseAr = str(form, "phraseAr", 500);
  const phraseEn = str(form, "phraseEn", 500);
  const description = str(form, "description", 1000);
  const category = str(form, "category", 40);
  const dialect = str(form, "dialect", 40);
  const source = str(form, "source", 120) || "phrase-suggestion";
  const sourceUrl = str(form, "sourceUrl", 500) || null;
  const style = str(form, "style", 80) || null;
  const title = str(form, "title", 200) || null;
  if (!phraseAr || !phraseEn) return fail("invalid", "phrase");
  if (!isDesignSuggestionCategory(category)) return fail("invalid", "category");
  if (!isDesignSuggestionDialect(dialect)) return fail("invalid", "dialect");

  const id = newSuggestionId();
  const image = await resolveImage(form, id);
  if (image === undefined) return fail("invalid", "image");

  const designStatusRaw = str(form, "designStatus", 20);
  const designStatus: DesignSuggestionDesignStatus = isDesignSuggestionDesignStatus(designStatusRaw)
    ? designStatusRaw
    : image || sourceUrl
      ? "generated"
      : "phrase_only";

  const now = new Date().toISOString();
  const suggestion: DesignSuggestion = {
    approvalStatus: "pending",
    category: category as DesignSuggestionCategory,
    createdAt: now,
    description,
    designStatus,
    dialect: dialect as DesignSuggestionDialect,
    feedback: null,
    id,
    imageUrl: image,
    phraseAr,
    phraseEn,
    reviewedAt: null,
    reviewedBy: null,
    source,
    sourceUrl,
    style,
    title,
    updatedAt: now,
  };
  try {
    await saveSuggestion(suggestion);
  } catch {
    return fail("failed");
  }
  return ok("created", id);
}

export async function updateDesignSuggestionStatus(
  form: FormData,
  actor: string,
): Promise<AdminActionResult> {
  const id = str(form, "id", 80);
  const approvalStatus = str(form, "approvalStatus", 20) || str(form, "status", 20);
  if (!id || !isDesignSuggestionApprovalStatus(approvalStatus)) return fail("invalid");
  if (approvalStatus === "pending") return fail("invalid", "approvalStatus");

  let existing: DesignSuggestion | null;
  try {
    existing = await getSuggestion(id);
  } catch {
    return fail("failed");
  }
  if (!existing) return fail("missing");

  const now = new Date().toISOString();
  const nextFeedback =
    form.has("feedback") || form.has("feedbackNote") ? feedbackOf(form) : existing.feedback;
  try {
    await saveSuggestion({
      ...existing,
      approvalStatus: approvalStatus as DesignSuggestionApprovalStatus,
      feedback: nextFeedback,
      reviewedAt: now,
      reviewedBy: actor,
      updatedAt: now,
    });
  } catch {
    return fail("failed");
  }
  return ok(approvalStatus === "approved" ? "approved" : "declined", id);
}

export async function updateDesignSuggestionNote(form: FormData): Promise<AdminActionResult> {
  const id = str(form, "id", 80);
  if (!id) return fail("invalid");
  let existing: DesignSuggestion | null;
  try {
    existing = await getSuggestion(id);
  } catch {
    return fail("failed");
  }
  if (!existing) return fail("missing");
  try {
    await saveSuggestion({
      ...existing,
      feedback: feedbackOf(form),
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return fail("failed");
  }
  return ok("noted", id);
}

/** Attach arabicdesign.ai artwork after Moe approved the phrase. */
export async function attachDesignSuggestionArtwork(form: FormData): Promise<AdminActionResult> {
  const id = str(form, "id", 80);
  if (!id) return fail("invalid");
  let existing: DesignSuggestion | null;
  try {
    existing = await getSuggestion(id);
  } catch {
    return fail("failed");
  }
  if (!existing) return fail("missing");

  const image = await resolveImage(form, id);
  if (image === undefined) return fail("invalid", "image");
  if (!image && !str(form, "sourceUrl", 500)) return fail("invalid", "artwork");

  const sourceUrl = str(form, "sourceUrl", 500) || existing.sourceUrl;
  const style = str(form, "style", 80) || existing.style;
  const designStatusRaw = str(form, "designStatus", 20);
  const designStatus: DesignSuggestionDesignStatus = isDesignSuggestionDesignStatus(designStatusRaw)
    ? designStatusRaw
    : "generated";

  try {
    await saveSuggestion({
      ...existing,
      designStatus,
      imageUrl: image ?? existing.imageUrl,
      source: str(form, "source", 120) || existing.source || "arabicdesign.ai",
      sourceUrl,
      style,
      updatedAt: new Date().toISOString(),
    });
  } catch {
    return fail("failed");
  }
  return ok("attached", id);
}
