import { resolveBrowseParams } from "@/lib/collections";
import type { Locale } from "@/lib/i18n";

export interface DesignerCredit {
  handle: string;
  name: string;
  nameAr?: string;
}

/** Shirtat's in-house studio, credited when a product has no resolvable designer. */
export const SHIRTAT_DESIGNER: DesignerCredit = {
  handle: "shirtat",
  name: "Shirtat",
  nameAr: "شِرتات",
};

/** Square Shirtat mark used when a designer has no logo of their own. */
export const SHIRTAT_DESIGNER_LOGO = "/android-chrome-512x512.png";

/** Homepage featured designer. Change this handle to feature someone else. */
export const FEATURED_DESIGNER_HANDLE = "nihad";

const DESIGNER_PREFIX = "designer:";
const CREATOR_PREFIX = "creator:";
const HANDLE = /^[a-z0-9-]+$/;

export function isPublicDesigner(creator: {
  handle: string | null;
  hiddenFromDirectory?: boolean;
  status: string;
}): boolean {
  return (
    creator.status === "approved" &&
    Boolean(creator.handle) &&
    creator.handle !== SHIRTAT_DESIGNER.handle &&
    !creator.hiddenFromDirectory
  );
}

/** Display name the designer pages use: the submitted name, otherwise the account name. */
export function designerDisplayName(creator: {
  details?: { displayName?: string };
  name: string;
}): string {
  return creator.details?.displayName || creator.name;
}

export function publicDesignerCredits(
  creators: readonly {
    details?: { displayName?: string };
    handle: string | null;
    hiddenFromDirectory?: boolean;
    name: string;
    status: string;
  }[],
): DesignerCredit[] {
  const credits: DesignerCredit[] = [];
  for (const creator of creators) {
    if (!isPublicDesigner(creator) || !creator.handle) continue;
    credits.push({ handle: creator.handle, name: designerDisplayName(creator) });
  }
  return credits;
}

/** `designer:<handle>` wins over the legacy `creator:<handle>` tag. */
export function designerHandleFromTags(tags: readonly string[]): string | undefined {
  let legacy: string | undefined;
  for (const tag of tags) {
    const value = tag.trim().toLowerCase();
    if (value.startsWith(DESIGNER_PREFIX)) {
      const handle = value.slice(DESIGNER_PREFIX.length);
      if (HANDLE.test(handle)) return handle;
      continue;
    }
    if (legacy || !value.startsWith(CREATOR_PREFIX)) continue;
    const handle = value.slice(CREATOR_PREFIX.length);
    if (HANDLE.test(handle)) legacy = handle;
  }
  return legacy;
}

export function designerCopy(
  designer: { bio: string; bioAr?: string; name: string; nameAr?: string },
  locale: Locale,
): { bio: string; name: string } {
  if (locale !== "ar") return { bio: designer.bio, name: designer.name };
  return {
    bio: designer.bioAr || designer.bio,
    name: designer.nameAr || designer.name,
  };
}

const FEATURED_DESIGNER_LIMIT = 4;
const FEATURED_DESIGNER_TARGET = 3;

function designName(title: string): string {
  const match = /^(.*?)\s*\(/.exec(title);
  return (match?.[1] ?? title).trim().toLowerCase();
}

function productTypeName(title: string): string {
  const match = /^.*?\([^)]*\)\s*(.*)$/.exec(title);
  return (match?.[1] ?? title).trim();
}

/** Lower is a better representative: a plain tee, then any tee, then a hoodie. */
function representativeRank(title: string): number {
  const type = productTypeName(title);
  if (/^t-?shirts?$/i.test(type)) return 0;
  if (/t-?shirt/i.test(type)) return 1;
  if (/hoodie/i.test(type)) return 2;
  return 3;
}

/** One product per design, preferring a plain tee, then filled to three and capped at four. */
export function pickFeaturedDesignerProducts<
  T extends { handle: string; image: { url: string } | null; title: string },
>(products: readonly T[]): T[] {
  const chosen = new Map<string, T>();
  for (const product of products) {
    if (!product.image) continue;
    const key = designName(product.title);
    const current = chosen.get(key);
    if (!current || representativeRank(product.title) < representativeRank(current.title)) {
      chosen.set(key, product);
    }
  }
  const picks = [...chosen.values()].slice(0, FEATURED_DESIGNER_LIMIT);
  if (picks.length >= FEATURED_DESIGNER_TARGET) return picks;
  const seen = new Set(picks.map((product) => product.handle));
  for (const product of products) {
    if (picks.length >= FEATURED_DESIGNER_TARGET) break;
    if (!product.image || seen.has(product.handle)) continue;
    seen.add(product.handle);
    picks.push(product);
  }
  return picks;
}

/** Storefront search query for products tagged to this designer, including the legacy creator tag. */
export function designerProductQuery(handle: string): string | null {
  const normalized = handle.trim().toLowerCase();
  if (!HANDLE.test(normalized)) return null;
  return `tag:"designer:${normalized}" OR tag:"creator:${normalized}"`;
}

const DESIGNER_PATH = /^\/designers\/([^/]+)\/?$/;
const REFINED_DESIGNER_PATH = /^\/designers\/[^/]+\/refine\/?$/;

// Filtered and sorted designer catalogs render from the request-time refine route, same as collections.
export function getRefinedDesignerPath(pathname: string, search: string): string | null {
  const handle = DESIGNER_PATH.exec(pathname)?.[1];
  if (!handle || !resolveBrowseParams(search).dataSearch) return null;
  return `/designers/${handle}/refine`;
}

export function isRefinedDesignerPath(pathname: string): boolean {
  return REFINED_DESIGNER_PATH.test(pathname);
}

/** Public designer for a product's tags, or the Shirtat studio when the tag is missing or unknown. */
export function resolveDesignerCredit(
  tags: readonly string[],
  designers: readonly DesignerCredit[],
): DesignerCredit {
  const handle = designerHandleFromTags(tags);
  if (!handle || handle === SHIRTAT_DESIGNER.handle) return SHIRTAT_DESIGNER;
  return designers.find((designer) => designer.handle === handle) ?? SHIRTAT_DESIGNER;
}
