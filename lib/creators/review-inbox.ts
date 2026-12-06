import { designProductTypeIds, getProductType } from "./product-types";
import { designReviewStatus } from "./review-status";

/** A saved design, including submissions that stored only productTypeId. */
export interface ReviewDesignInput {
  applied?: readonly { status?: string | null }[] | null;
  createdAt?: string | null;
  file?: { pathname?: string | null } | null;
  id?: string | null;
  productTypeId?: string | null;
  productTypeIds?: readonly string[] | null;
  reviewStatus?: string | null;
  shopifyProductId?: string | null;
  status?: string | null;
  title?: string | null;
}

export interface ReviewCreatorInput {
  designs?: readonly ReviewDesignInput[] | null;
  handle?: string | null;
  id: string;
  name: string;
}

/** One submitted design the owner has not put on a product yet. */
export interface WaitingDesign {
  createdAt: string;
  creatorId: string;
  designId: string;
  designerHandle: string | null;
  designerName: string;
  filePath: string | null;
  productTypeIds: string[];
  title: string;
  typeLabels: string[];
}

const ON_A_PRODUCT = new Set(["draft", "published"]);

/** Submitted, still pending a decision, and not already a Shopify draft or a live product. */
export function isWaitingForReview(design: ReviewDesignInput): boolean {
  if (designReviewStatus(design) !== "pending") return false;
  if (design.status !== "submitted") return false;
  if (typeof design.shopifyProductId === "string" && design.shopifyProductId.trim()) return false;
  return !(design.applied ?? []).some((item) => item?.status && ON_A_PRODUCT.has(item.status));
}

export function reviewTypeLabels(ids: readonly string[]): string[] {
  return ids.map((id) => getProductType(id)?.labelEn ?? id);
}

/** Newest submission first. A legacy productTypeId is kept when productTypeIds was not stored. */
export function waitingDesigns(creators: readonly ReviewCreatorInput[]): WaitingDesign[] {
  const rows: WaitingDesign[] = [];
  for (const creator of creators) {
    const handle = creator.handle?.trim() || null;
    for (const design of creator.designs ?? []) {
      const designId = design?.id?.trim();
      if (!designId || !isWaitingForReview(design)) continue;
      const productTypeIds = designProductTypeIds(design);
      const title = design.title?.trim() || "Untitled design";
      rows.push({
        createdAt: design.createdAt?.trim() || "",
        creatorId: creator.id,
        designId,
        designerHandle: handle,
        designerName: creator.name.trim() || "A designer",
        filePath: design.file?.pathname?.trim() || null,
        productTypeIds,
        title,
        typeLabels: reviewTypeLabels(productTypeIds),
      });
    }
  }
  return rows.sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.designId.localeCompare(a.designId),
  );
}
