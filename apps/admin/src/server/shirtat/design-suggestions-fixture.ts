import type { DesignSuggestionsView, DesignSuggestionView } from "../../../../../lib/admin-api/types.ts";
import { DESIGN_SUGGESTION_SEEDS, mergeSuggestionSeeds } from "../../../../../lib/design-suggestions/seed.ts";

const ratings = new Map<string, DesignSuggestionView>(
  DESIGN_SUGGESTION_SEEDS.map((row) => [row.id, structuredClone(row)]),
);

export function sampleDesignSuggestionsView(filters?: { category?: string; status?: string }): DesignSuggestionsView {
  const all = mergeSuggestionSeeds([...ratings.values()]);
  for (const row of all) ratings.set(row.id, row);
  const items = all
    .filter((row) => !filters?.status || row.status === filters.status)
    .filter((row) => !filters?.category || row.category === filters.category);
  return {
    counts: {
      approved: all.filter((row) => row.status === "approved").length,
      declined: all.filter((row) => row.status === "declined").length,
      pending: all.filter((row) => row.status === "pending").length,
      total: all.length,
    },
    items,
    storeError: false,
  };
}

export function applySampleSuggestionAction(
  op: "create" | "note" | "status",
  form: FormData,
): { code: string; detail?: string; ok: boolean } {
  if (op === "create") {
    const id = `sample-${Date.now()}`;
    const now = new Date().toISOString();
    const category = String(form.get("category") ?? "cultures");
    const dialect = String(form.get("dialect") ?? "pan-arab");
    const phraseAr = String(form.get("phraseAr") ?? "").trim();
    const phraseEn = String(form.get("phraseEn") ?? "").trim();
    if (!phraseAr || !phraseEn) return { code: "invalid", detail: "phrase", ok: false };
    ratings.set(id, {
      category: category as DesignSuggestionView["category"],
      createdAt: now,
      description: String(form.get("description") ?? "").trim(),
      dialect: dialect as DesignSuggestionView["dialect"],
      feedbackNote: null,
      id,
      imageUrl: String(form.get("imageUrl") ?? "").trim() || null,
      phraseAr,
      phraseEn,
      reviewedAt: null,
      reviewedBy: null,
      source: String(form.get("source") ?? "phrase-suggestion").trim() || "phrase-suggestion",
      sourceUrl: String(form.get("sourceUrl") ?? "").trim() || null,
      status: "pending",
      style: String(form.get("style") ?? "").trim() || null,
      title: String(form.get("title") ?? "").trim() || null,
      updatedAt: now,
    });
    return { code: "created", detail: id, ok: true };
  }

  const id = String(form.get("id") ?? "");
  const existing = ratings.get(id) ?? DESIGN_SUGGESTION_SEEDS.find((row) => row.id === id);
  if (!existing) return { code: "missing", ok: false };

  if (op === "note") {
    ratings.set(id, {
      ...existing,
      feedbackNote: String(form.get("feedbackNote") ?? "").trim() || null,
      updatedAt: new Date().toISOString(),
    });
    return { code: "noted", detail: id, ok: true };
  }

  const status = String(form.get("status") ?? "");
  if (status !== "approved" && status !== "declined") return { code: "invalid", ok: false };
  const now = new Date().toISOString();
  ratings.set(id, {
    ...existing,
    feedbackNote: form.has("feedbackNote")
      ? String(form.get("feedbackNote") ?? "").trim() || null
      : existing.feedbackNote,
    reviewedAt: now,
    reviewedBy: "moe@10claws.com",
    status,
    updatedAt: now,
  });
  return { code: status, detail: id, ok: true };
}
