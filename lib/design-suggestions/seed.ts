import type { DesignSuggestion } from "./index";

/**
 * Initial arabicdesign.ai designs for the owner approval queue.
 * Blob records with the same id override these; approve/disapprove writes that override.
 */
export const DESIGN_SUGGESTION_SEEDS: readonly DesignSuggestion[] = [
  {
    category: "poetry",
    createdAt: "2026-12-19T08:00:00.000Z",
    description: "Bauhaus calligraphy. Classic Levantine line, steady as a mountain.",
    dialect: "levantine",
    feedbackNote: null,
    id: "arabicdesign-79528",
    imageUrl: "/design-suggestions/79528-poetry-ya-jabal.webp",
    phraseAr: "يا جبل ما يهزك ريح",
    phraseEn: "Ya Jabal — O mountain, no wind shakes you",
    reviewedAt: null,
    reviewedBy: null,
    source: "arabicdesign.ai",
    sourceUrl: "https://arabicdesign.ai/en/design/79528",
    status: "pending",
    style: "Bauhaus",
    title: "Ya Jabal",
    updatedAt: "2026-12-19T08:00:00.000Z",
  },
  {
    category: "occasions",
    createdAt: "2026-12-19T08:01:00.000Z",
    description: "Ateeq calligraphy. The standard greeting for Eid and new years.",
    dialect: "pan-arab",
    feedbackNote: null,
    id: "arabicdesign-79529",
    imageUrl: "/design-suggestions/79529-occasions-kul-aam.webp",
    phraseAr: "كل عام وأنتم بخير",
    phraseEn: "Kul Aam wa Antum Bikhair — May every year find you well",
    reviewedAt: null,
    reviewedBy: null,
    source: "arabicdesign.ai",
    sourceUrl: "https://arabicdesign.ai/en/design/79529",
    status: "pending",
    style: "Ateeq",
    title: "Kul Aam wa Antum Bikhair",
    updatedAt: "2026-12-19T08:01:00.000Z",
  },
  {
    category: "cultures",
    createdAt: "2026-12-19T08:02:00.000Z",
    description: "Graffiti calligraphy. Egyptian humor — our story is with God.",
    dialect: "egyptian",
    feedbackNote: null,
    id: "arabicdesign-79530",
    imageUrl: "/design-suggestions/79530-culture-ala-allah.webp",
    phraseAr: "على الله حكايتنا",
    phraseEn: "Ala Allah Hekayetna — Our story is with God",
    reviewedAt: null,
    reviewedBy: null,
    source: "arabicdesign.ai",
    sourceUrl: "https://arabicdesign.ai/en/design/79530",
    status: "pending",
    style: "Graffiti",
    title: "Ala Allah Hekayetna",
    updatedAt: "2026-12-19T08:02:00.000Z",
  },
];

export function seedById(id: string): DesignSuggestion | null {
  return DESIGN_SUGGESTION_SEEDS.find((row) => row.id === id) ?? null;
}

/** Stored blob rows win; any seed not yet reviewed/overridden stays in the queue. */
export function mergeSuggestionSeeds(stored: readonly DesignSuggestion[]): DesignSuggestion[] {
  const byId = new Map(stored.map((row) => [row.id, row]));
  for (const seed of DESIGN_SUGGESTION_SEEDS) {
    if (!byId.has(seed.id)) byId.set(seed.id, seed);
  }
  return [...byId.values()].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id),
  );
}
