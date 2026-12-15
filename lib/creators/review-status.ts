import type { DesignReviewStatus } from "./types";

/**
 * Designer email on approve or decline stays off.
 * The owner still sees the decision, and the designer sees it on their dashboard.
 * Nothing in this module sends mail. Turn the flag on only after a sender exists.
 */
export const DESIGN_REVIEW_NOTIFY_DESIGNERS = false;

export function designerReviewEmailEnabled(): boolean {
  return DESIGN_REVIEW_NOTIFY_DESIGNERS;
}

/** Older records stored only the product workflow status. A saved review decision wins. */
export function designReviewStatus(design: {
  reviewStatus?: string | null;
  status?: string | null;
}): DesignReviewStatus {
  if (
    design.reviewStatus === "pending" ||
    design.reviewStatus === "approved" ||
    design.reviewStatus === "declined"
  ) {
    return design.reviewStatus;
  }
  if (design.status === "rejected") return "declined";
  if (design.status === "published" || design.status === "draft") return "approved";
  return "pending";
}
