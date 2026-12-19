import type { DesignSuggestionsView, DesignSuggestionView } from "../../../../../lib/admin-api/types.ts";
import {
  isDesignSuggestionApprovalStatus,
  suggestionsForApprovalView,
} from "../../../../../lib/design-suggestions/index.ts";
import { DESIGN_SUGGESTION_SEEDS, mergeSuggestionSeeds } from "../../../../../lib/design-suggestions/seed.ts";

const SAMPLE_QUEUE_EXTRAS: readonly DesignSuggestionView[] = [
  {
    approvalStatus: "pending",
    category: "baby",
    createdAt: "2026-12-19T08:18:00.000Z",
    description: "Soft welcome for a newborn.",
    designStatus: "phrase_only",
    dialect: "pan-arab",
    feedback: null,
    id: "phrase-ahlan-ya-saghir",
    imageUrl: null,
    phraseAr: "أهلاً يا صغير",
    phraseEn: "Welcome, little one",
    reviewedAt: null,
    reviewedBy: null,
    source: "phrase-suggestion",
    sourceUrl: null,
    style: null,
    title: "Ahlan Ya Saghir",
    updatedAt: "2026-12-19T08:18:00.000Z",
  },
  {
    approvalStatus: "pending",
    category: "humor",
    createdAt: "2026-12-19T08:19:00.000Z",
    description: "Playful Gulf reply — take it easy.",
    designStatus: "phrase_only",
    dialect: "gulf",
    feedback: null,
    id: "phrase-hadi-laab",
    imageUrl: null,
    phraseAr: "هدي اللعب",
    phraseEn: "Take it easy",
    reviewedAt: null,
    reviewedBy: null,
    source: "phrase-suggestion",
    sourceUrl: null,
    style: null,
    title: "Hadi El Laab",
    updatedAt: "2026-12-19T08:19:00.000Z",
  },
  {
    approvalStatus: "pending",
    category: "poetry",
    createdAt: "2026-12-19T08:20:00.000Z",
    description: "Short classical line about patience.",
    designStatus: "phrase_only",
    dialect: "classical",
    feedback: null,
    id: "phrase-sabr-jameel",
    imageUrl: null,
    phraseAr: "صبر جميل",
    phraseEn: "Beautiful patience",
    reviewedAt: null,
    reviewedBy: null,
    source: "phrase-suggestion",
    sourceUrl: null,
    style: null,
    title: "Sabr Jameel",
    updatedAt: "2026-12-19T08:20:00.000Z",
  },
];

function sampleQueueSeeds(): DesignSuggestionView[] {
  return [...DESIGN_SUGGESTION_SEEDS, ...SAMPLE_QUEUE_EXTRAS].map((row) => structuredClone(row));
}

const ratings = new Map<string, DesignSuggestionView>(sampleQueueSeeds().map((row) => [row.id, row]));

export function resetSampleDesignSuggestions() {
  ratings.clear();
  for (const row of sampleQueueSeeds()) ratings.set(row.id, row);
}

function countView(all: DesignSuggestionView[]): DesignSuggestionsView["counts"] {
  const counts = {
    approved: 0,
    declined: 0,
    generated: 0,
    pending: 0,
    phraseOnly: 0,
    published: 0,
    total: all.length,
  };
  for (const row of all) {
    if (row.approvalStatus === "approved") counts.approved += 1;
    else if (row.approvalStatus === "declined") counts.declined += 1;
    else counts.pending += 1;
    if (row.designStatus === "generated") counts.generated += 1;
    else if (row.designStatus === "published") counts.published += 1;
    else counts.phraseOnly += 1;
  }
  return counts;
}

export function sampleDesignSuggestionsView(filters?: {
  approvalStatus?: string;
  category?: string;
  designStatus?: string;
  dialect?: string;
  status?: string;
}): DesignSuggestionsView {
  const all = mergeSuggestionSeeds([...ratings.values()]);
  for (const row of all) ratings.set(row.id, row);
  const approval = filters?.approvalStatus ?? filters?.status;
  const listed = all
    .filter((row) => !filters?.designStatus || row.designStatus === filters.designStatus)
    .filter((row) => !filters?.category || row.category === filters.category)
    .filter((row) => !filters?.dialect || row.dialect === filters.dialect);
  const items = suggestionsForApprovalView(
    listed,
    approval && isDesignSuggestionApprovalStatus(approval) ? approval : undefined,
  );
  return { counts: countView(all), items, storeError: false };
}

export function applySampleSuggestionAction(
  op: "attach" | "create" | "note" | "status",
  form: FormData,
): { code: string; detail?: string; ok: boolean } {
  if (op === "create") {
    const id = `sample-${Date.now()}`;
    const now = new Date().toISOString();
    const category = String(form.get("category") ?? "cultures");
    const dialect = String(form.get("dialect") ?? "pan-arab");
    const phraseAr = String(form.get("phraseAr") ?? "").trim();
    const phraseEn = String(form.get("phraseEn") ?? "").trim();
    const imageUrl = String(form.get("imageUrl") ?? "").trim() || null;
    const sourceUrl = String(form.get("sourceUrl") ?? "").trim() || null;
    if (!phraseAr || !phraseEn) return { code: "invalid", detail: "phrase", ok: false };
    ratings.set(id, {
      approvalStatus: "pending",
      category: category as DesignSuggestionView["category"],
      createdAt: now,
      description: String(form.get("description") ?? "").trim(),
      designStatus: imageUrl || sourceUrl ? "generated" : "phrase_only",
      dialect: dialect as DesignSuggestionView["dialect"],
      feedback: null,
      id,
      imageUrl,
      phraseAr,
      phraseEn,
      reviewedAt: null,
      reviewedBy: null,
      source: String(form.get("source") ?? "phrase-suggestion").trim() || "phrase-suggestion",
      sourceUrl,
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
    const feedback = String(form.get("feedback") ?? form.get("feedbackNote") ?? "").trim() || null;
    ratings.set(id, { ...existing, feedback, updatedAt: new Date().toISOString() });
    return { code: "noted", detail: id, ok: true };
  }

  if (op === "attach") {
    const imageUrl = String(form.get("imageUrl") ?? "").trim() || existing.imageUrl;
    const sourceUrl = String(form.get("sourceUrl") ?? "").trim() || existing.sourceUrl;
    ratings.set(id, {
      ...existing,
      designStatus: "generated",
      imageUrl,
      source: String(form.get("source") ?? existing.source).trim() || "arabicdesign.ai",
      sourceUrl,
      style: String(form.get("style") ?? "").trim() || existing.style,
      updatedAt: new Date().toISOString(),
    });
    return { code: "attached", detail: id, ok: true };
  }

  const approvalStatus = String(form.get("approvalStatus") ?? form.get("status") ?? "");
  if (approvalStatus !== "approved" && approvalStatus !== "declined") return { code: "invalid", ok: false };
  const now = new Date().toISOString();
  const hasFeedback = form.has("feedback") || form.has("feedbackNote");
  ratings.set(id, {
    ...existing,
    approvalStatus,
    feedback: hasFeedback
      ? String(form.get("feedback") ?? form.get("feedbackNote") ?? "").trim() || null
      : existing.feedback,
    reviewedAt: now,
    reviewedBy: "moe@10claws.com",
    updatedAt: now,
  });
  return { code: approvalStatus, detail: id, ok: true };
}
