import type { AdminActionResult } from "../../../../../../../../lib/admin-api/types.ts";
import { type DesignLocale, text } from "./copy";

const MESSAGES: Record<string, string> = {
  applied: "Design applied: Shopify drafts created.",
  confirm: "Tick confirm before deleting a designer.",
  created: "Shopify drafts created from the design.",
  deleted: "Designer deleted.",
  failed: "The change did not go through.",
  file: "Design file must be PNG or JPG, up to 4 MB.",
  handle: "Handle must be 2–39 characters: lowercase letters, numbers and hyphens.",
  images:
    "Draft saved, but a colour has no variant image, so it stays unpublished. المسودة محفوظة، لكن لوناً بلا صورة على المتغير، لذا تبقى غير منشورة.",
  invalid: "That request was not valid.",
  needhandle: "Assign a handle before approving.",
  notfound: "Designer not found.",
  picks: "Pick at least one product, a category and a title (and a file for new designs).",
  saved: "Saved.",
  shopify: "Shopify request failed. See the error on the design below.",
  taken: "That handle is already used by another designer.",
  "email:sent": "Details email sent (Cloudflare Email Service).",
  "email:queued": "Email could not be sent directly, so it was queued. Copy the link below if needed.",
  "email:not_configured":
    "Email provider not configured yet. A new link was generated; copy it below and send it manually.",
  "email:failed": "Email failed to send. A new link was generated; copy it below.",
};

export function actionMessage(result: AdminActionResult, locale: DesignLocale = "en"): string {
  if (result.code === "approved") return text(locale, "approvedMsg");
  if (result.code === "declined") return text(locale, "declinedMsg");
  if (result.code === "paid") return text(locale, "paidMsg");
  if (result.code === "paid-replay") return text(locale, "paidReplay");
  if (result.code === "paid-pending-migration") return text(locale, "paidPendingMigration");
  if (result.code === "paid-method-migration") return text(locale, "paidMethodMigration");
  if (result.code === "paid-copy-failed") return text(locale, "paidCopyFailed");
  if (result.code === "method") return text(locale, "methodMsg");
  if (result.code === "amount") return text(locale, "amountMsg");
  if (result.code === "date") return text(locale, "dateMsg");
  if (result.code === "over") return text(locale, "overMsg", { amount: result.detail ?? "" });
  if (result.code === "sales") return text(locale, "salesMsg");
  if (result.code === "code") {
    return result.ok
      ? `Follower code ${result.detail ?? ""} is ready.`.replace(/\s{2,}/g, " ")
      : (result.detail ?? "Could not create the follower code.");
  }
  const base = MESSAGES[result.code] ?? result.code;
  if (result.code === "created" && result.detail) return `${base} (${result.detail} products)`;
  return result.detail ? `${base} (${result.detail})` : base;
}
