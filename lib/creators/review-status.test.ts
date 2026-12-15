import assert from "node:assert/strict";
import test from "node:test";

import { designReviewStatus, designerReviewEmailEnabled } from "./review-status";

test("designer review email stays off", () => {
  assert.equal(designerReviewEmailEnabled(), false);
});

test("a saved review decision wins over the product status", () => {
  assert.equal(designReviewStatus({ reviewStatus: "pending", status: "published" }), "pending");
  assert.equal(designReviewStatus({ reviewStatus: "approved", status: "submitted" }), "approved");
  assert.equal(designReviewStatus({ reviewStatus: "declined", status: "submitted" }), "declined");
});

test("older records derive pending, approved or declined from the product status", () => {
  assert.equal(designReviewStatus({ status: "submitted" }), "pending");
  assert.equal(designReviewStatus({}), "pending");
  assert.equal(designReviewStatus({ status: "draft" }), "approved");
  assert.equal(designReviewStatus({ status: "published" }), "approved");
  assert.equal(designReviewStatus({ status: "rejected" }), "declined");
});
