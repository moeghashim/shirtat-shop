import assert from "node:assert/strict";
import test from "node:test";

import { isWaitingForReview, reviewTypeLabels, waitingDesigns } from "./review-inbox";

const fadi = {
  handle: "fadi",
  id: "creator-fadi",
  name: "Fadi",
};

test("a submitted design with no product is waiting, newest first", () => {
  const rows = waitingDesigns([
    {
      ...fadi,
      designs: [
        {
          createdAt: "2026-11-30T09:00:00.000Z",
          file: { pathname: "uploads/fadi/old.png" },
          id: "old",
          productTypeId: "Poster",
          status: "submitted",
          title: "  From the archive  ",
        },
        {
          createdAt: "2026-11-30T10:00:00.000Z",
          file: { pathname: "uploads/fadi/new.png" },
          id: "new",
          productTypeIds: ["hoodie", "t-shirt", "hoodie"],
          status: "submitted",
          title: "يا كل",
        },
        {
          applied: [{ status: "draft" }],
          createdAt: "2026-11-30T11:00:00.000Z",
          id: "drafted",
          status: "submitted",
          title: "Already a draft",
        },
        {
          createdAt: "2026-11-30T12:00:00.000Z",
          id: "live",
          shopifyProductId: "gid://shopify/Product/1",
          status: "published",
          title: "Live",
        },
        {
          applied: [{ status: "failed" }],
          createdAt: "2026-11-30T08:00:00.000Z",
          id: "retry",
          productTypeId: "mug",
          productTypeIds: ["tote-bag"],
          status: "submitted",
          title: "Try again",
        },
        {
          createdAt: "2026-11-30T13:00:00.000Z",
          id: "rejected",
          status: "rejected",
          title: "No",
        },
      ],
    },
    {
      designs: [
        {
          createdAt: "2026-11-30T10:30:00.000Z",
          id: "aaa",
          status: "submitted",
          title: "",
        },
      ],
      handle: " ",
      id: "creator-nora",
      name: " Nora ",
    },
  ]);

  assert.deepEqual(
    rows.map((row) => row.designId),
    ["aaa", "new", "old", "retry"],
  );
  assert.equal(rows[0]?.designerName, "Nora");
  assert.equal(rows[0]?.title, "Untitled design");
  assert.equal(rows[0]?.designerHandle, null);
  assert.deepEqual(rows[1]?.productTypeIds, ["hoodie", "t-shirt"]);
  assert.deepEqual(rows[1]?.typeLabels, ["Hoodie", "T-shirt"]);
  assert.equal(rows[1]?.filePath, "uploads/fadi/new.png");
  assert.deepEqual(rows[2]?.productTypeIds, ["Poster"]);
  assert.deepEqual(rows[2]?.typeLabels, ["Print"]);
  assert.deepEqual(rows[3]?.productTypeIds, ["tote-bag"]);
  assert.equal(isWaitingForReview({ status: "draft" }), false);
  assert.equal(isWaitingForReview({ applied: [], status: "submitted" }), true);
  assert.equal(isWaitingForReview({ reviewStatus: "approved", status: "submitted" }), false);
  assert.equal(isWaitingForReview({ reviewStatus: "declined", status: "submitted" }), false);
  assert.equal(
    isWaitingForReview({ shopifyProductId: "gid://shopify/Product/9", status: "submitted" }),
    false,
  );
});

test("an empty productTypeIds list does not fall back to productTypeId", () => {
  const [row] = waitingDesigns([
    {
      ...fadi,
      designs: [
        {
          createdAt: "2026-11-30T10:00:00.000Z",
          id: "none",
          productTypeId: "mug",
          productTypeIds: [],
          status: "submitted",
          title: "No hint",
        },
      ],
    },
  ]);
  assert.deepEqual(row?.productTypeIds, []);
  assert.deepEqual(reviewTypeLabels(["print", "missing-type"]), ["Print", "missing-type"]);
  assert.deepEqual(waitingDesigns([{ ...fadi, designs: undefined }]), []);
  assert.deepEqual(waitingDesigns([{ ...fadi, designs: [{ id: "  ", status: "submitted" }] }]), []);
});
