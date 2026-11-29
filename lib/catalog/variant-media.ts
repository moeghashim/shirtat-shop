/** Plans which Printify mockup belongs to which colour, and the Shopify media that follows. */

export const DESIGN_CLOSE_UP_ALT = "design close-up";

/** Card hover promotes an image whose alt mentions design, artwork, or calligraphy. */
const HOVER_ALT = /\b(design|artwork|calligraphy)\b/i;

export interface PrintifyImage {
  is_default?: boolean;
  is_selected_for_publishing?: boolean;
  position?: string;
  src?: string;
  variant_ids?: number[];
}

export interface ColorMockup {
  color: string;
  src: string;
}

export interface PlannedMedia {
  alt: string;
  originalSource: string;
}

export interface ProductMediaPlan {
  files: PlannedMedia[];
  /** Colour → the one image attached to every size of that colour. */
  variantSources: Record<string, PlannedMedia>;
}

export interface MediaNode {
  alt: string;
  id: string;
  status: string;
}

export interface VariantNode {
  color: string;
  id: string;
  mediaCount: number;
}

export function mockupAlt(color: string): string {
  return `${color} front mockup`;
}

export function isWhiteColor(color: string): boolean {
  return /^white\b/i.test(color.trim());
}

/** Black when it is one of the colours, otherwise the first non-white, otherwise the only colour. */
export function preferredFeaturedColor(colors: string[]): string {
  const black = colors.find((color) => color.trim().toLowerCase() === "black");
  if (black) return black;
  return colors.find((color) => !isWhiteColor(color)) ?? colors[0] ?? "";
}

function leadColor(colors: string[], mockups: ColorMockup[]): string {
  const preferred = preferredFeaturedColor(colors);
  if (mockups.length === 0) return preferred;
  const available = new Set(mockups.map((mockup) => mockup.color));
  if (available.has(preferred)) return preferred;
  return colors.find((color) => available.has(color)) ?? preferred;
}

/** Lead colour first (the one that should be featured), then the owner's remaining order. */
export function orderColors(colors: string[], mockups: ColorMockup[] = []): string[] {
  const lead = leadColor(colors, mockups);
  return [lead, ...colors.filter((color) => color !== lead)].filter(Boolean);
}

function imageColors(image: PrintifyImage, colorByVariant: Map<number, string>): string[] {
  const colors = new Set<string>();
  for (const id of image.variant_ids ?? []) {
    const color = colorByVariant.get(Number(id));
    if (color) colors.add(color);
  }
  return [...colors];
}

function rankImage(image: PrintifyImage, index: number): number {
  const front = /^front($|[_-])/i.test(image.position ?? "") ? 8 : 0;
  const preferred = image.is_default ? 4 : 0;
  const published = image.is_selected_for_publishing === false ? 0 : 2;
  return front + preferred + published - index / 1000;
}

/**
 * One front mockup per colour. A shot that spans more than one colour is skipped, and extra
 * camera angles are not kept: the old six-image cap dropped every colour after the first few.
 */
export function selectFrontMockups(
  images: PrintifyImage[],
  variantIds: Record<string, number>,
  colors: string[],
  frontsOnly = false,
): ColorMockup[] {
  const colorByVariant = new Map<number, string>();
  for (const [key, id] of Object.entries(variantIds)) {
    const color = key.split("|")[0];
    if (color) colorByVariant.set(id, color);
  }
  const wanted = new Set(colors);
  const byColor = new Map<string, { image: PrintifyImage; rank: number }>();
  images.forEach((image, index) => {
    if (!image.src) return;
    if (frontsOnly && !/^front($|[_-])/i.test(image.position ?? "")) return;
    const shown = imageColors(image, colorByVariant);
    if (shown.length !== 1 || !wanted.has(shown[0]!)) return;
    const color = shown[0]!;
    const rank = rankImage(image, index);
    const current = byColor.get(color);
    if (!current || rank > current.rank) byColor.set(color, { image, rank });
  });
  return colors.flatMap((color) => {
    const picked = byColor.get(color);
    return picked?.image.src ? [{ color, src: picked.image.src }] : [];
  });
}

export function planProductMedia(input: {
  colors: string[];
  designUrl?: string;
  mockups: ColorMockup[];
}): ProductMediaPlan {
  const ordered = orderColors(input.colors, input.mockups);
  const byColor = new Map(input.mockups.map((mockup) => [mockup.color, mockup.src]));
  const files: PlannedMedia[] = [];
  const lead = ordered.find((color) => byColor.has(color));
  if (lead) {
    const src = byColor.get(lead);
    if (src) files.push({ alt: mockupAlt(lead), originalSource: src });
  }
  // Second slot stays inside homepage media(first: 3) and product-card media(first: 10).
  if (input.designUrl) files.push({ alt: DESIGN_CLOSE_UP_ALT, originalSource: input.designUrl });
  for (const color of ordered) {
    if (color === lead) continue;
    const src = byColor.get(color);
    if (src) files.push({ alt: mockupAlt(color), originalSource: src });
  }
  const variantSources: Record<string, PlannedMedia> = {};
  for (const color of input.colors) {
    const src = byColor.get(color);
    if (src) {
      variantSources[color] = { alt: mockupAlt(color), originalSource: src };
      continue;
    }
    if (input.colors.length === 1 && input.designUrl) {
      variantSources[color] = { alt: DESIGN_CLOSE_UP_ALT, originalSource: input.designUrl };
    }
  }
  return { files, variantSources };
}

export function mediaToAppend(
  media: MediaNode[],
  variants: VariantNode[],
): { mediaIds: string[]; variantId: string }[] {
  const ready = new Map<string, string>();
  const knownAlts = new Set<string>();
  for (const node of media) {
    if (!node.alt) continue;
    const alt = node.alt.trim().toLowerCase();
    knownAlts.add(alt);
    if (node.status === "READY" && node.id) ready.set(alt, node.id);
  }
  const colors = new Set(variants.map((variant) => variant.color).filter(Boolean));
  const closeUp = colors.size === 1 ? ready.get(DESIGN_CLOSE_UP_ALT) : undefined;
  const pairs: { mediaIds: string[]; variantId: string }[] = [];
  for (const variant of variants) {
    if (!variant.color || variant.mediaCount > 0) continue;
    const mockup = mockupAlt(variant.color).toLowerCase();
    const id = ready.get(mockup) ?? (knownAlts.has(mockup) ? undefined : closeUp);
    if (!id) continue;
    pairs.push({ mediaIds: [id], variantId: variant.id });
  }
  return pairs;
}

export function missingVariantColors(colors: string[], variants: VariantNode[]): string[] {
  return colors.filter(
    (color) => !variants.some((variant) => variant.color === color && variant.mediaCount > 0),
  );
}

export function hasDesignCloseUp(media: MediaNode[]): boolean {
  return media.some(
    (node) => node.status === "READY" && /design close-up/i.test(node.alt) && node.id,
  );
}

export function mediaStillProcessing(media: MediaNode[]): boolean {
  if (media.length === 0) return true;
  return media.some((node) => node.status !== "READY" && node.status !== "FAILED");
}

export function variantImageWarning(input: {
  extra?: string;
  missingCloseUp: boolean;
  missingColors: string[];
}): string | undefined {
  const parts: string[] = [];
  if (input.missingColors.length) {
    const list = input.missingColors.join(", ");
    parts.push(`Colours missing a variant image: ${list}. ألوان بلا صورة على المتغير: ${list}.`);
  }
  if (input.missingCloseUp) {
    parts.push("Missing the design close-up image. صورة تفاصيل التصميم غير موجودة.");
  }
  if (input.extra) parts.push(input.extra);
  return parts.length ? parts.join(" ") : undefined;
}

export function featuredMediaId(media: MediaNode[]): string | undefined {
  const fronts = media.filter(
    (node) => node.status === "READY" && /front mockup$/i.test(node.alt.trim()),
  );
  const nonWhite = fronts.find((node) => !isWhiteColor(node.alt.replace(/ front mockup$/i, "")));
  return (nonWhite ?? fronts[0])?.id;
}

/** Mockup alts must not match the card-hover pattern, or the hover image would be another mockup. */
export function mockupAltIsHoverImage(color: string): boolean {
  return HOVER_ALT.test(mockupAlt(color));
}
