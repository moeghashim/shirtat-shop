import assert from "node:assert/strict";
import test from "node:test";

import { translate } from "@/lib/i18n";

import {
  DESIGNER_PRODUCT_TYPES,
  PRODUCT_TYPES,
  designProductTypeIds,
  getProductType,
  parseSuggestedProductTypes,
  productTypeSizeLines,
  productTypesFromForm,
  suggestedColors,
  toggleProductType,
} from "./product-types";

test("a product type chip toggles on and off and leaves the other selections in place", () => {
  assert.deepEqual(toggleProductType([], "t-shirt"), ["t-shirt"]);
  const three = toggleProductType(toggleProductType(["t-shirt"], "hoodie"), "tote-bag");
  assert.deepEqual(three, ["t-shirt", "hoodie", "tote-bag"]);
  assert.deepEqual(toggleProductType(three, "hoodie"), ["t-shirt", "tote-bag"]);
  assert.deepEqual(toggleProductType(["tote-bag"], "tote-bag"), []);
  assert.deepEqual(toggleProductType(["jacket", "mug"], "jacket"), ["mug"]);
});

test("suggested product types may be empty, and each value must be a known type", () => {
  assert.deepEqual(parseSuggestedProductTypes([]), { ids: [] });
  assert.deepEqual(parseSuggestedProductTypes(["", "   "]), { ids: [] });
  assert.deepEqual(parseSuggestedProductTypes(["jacket", "t-shirt", "t-shirt"]), {
    ids: ["t-shirt", "jacket"],
  });
  assert.deepEqual(parseSuggestedProductTypes(["  mug  ", "cap"]), { ids: ["mug", "cap"] });
  assert.equal(parseSuggestedProductTypes(["t-shirt", "not-a-type"]), undefined);
  assert.equal(parseSuggestedProductTypes(["print"]), undefined);
  assert.equal(parseSuggestedProductTypes(["Poster"]), undefined);
  assert.equal(parseSuggestedProductTypes(["t-shirt", "print"]), undefined);
  assert.equal(parseSuggestedProductTypes(["x".repeat(41)]), undefined);
  assert.equal(
    PRODUCT_TYPES.some((type) => type.id === "not-a-type"),
    false,
  );
});

test("print is not offered, and an older Poster submission still has a label", () => {
  assert.equal(
    DESIGNER_PRODUCT_TYPES.some((type) => type.id === "print" || type.productType === "Poster"),
    false,
  );
  assert.equal(getProductType("print")?.labelEn, "Print");
  assert.equal(getProductType("print")?.labelAr, "لوحة مطبوعة");
  assert.equal(getProductType("Poster")?.labelEn, "Print");
  assert.equal(getProductType("Poster")?.labelAr, "لوحة مطبوعة");
  assert.deepEqual(designProductTypeIds({ productTypeId: "print" }), ["print"]);
  assert.deepEqual(designProductTypeIds({ productTypeId: "Poster" }), ["Poster"]);
  assert.equal(translate("ar", "Prints"), "Prints");
  const form = new FormData();
  form.append("productTypes", "tote-bag");
  form.append("productTypes", "print");
  assert.equal(productTypesFromForm(form), undefined);
});

test("the upload form accepts several product types and a legacy single field", () => {
  const empty = new FormData();
  assert.deepEqual(productTypesFromForm(empty), []);

  const legacy = new FormData();
  legacy.append("productType", "mug");
  assert.deepEqual(productTypesFromForm(legacy), ["mug"]);

  const many = new FormData();
  many.append("productTypes", "jacket");
  many.append("productTypes", "tote-bag");
  many.append("productTypes", "t-shirt");
  assert.deepEqual(productTypesFromForm(many), ["t-shirt", "tote-bag", "jacket"]);

  const mixed = new FormData();
  mixed.append("productType", "cap");
  mixed.append("productTypes", "beanie");
  assert.deepEqual(productTypesFromForm(mixed), ["cap", "beanie"]);

  const unknown = new FormData();
  unknown.append("productTypes", "hoodie");
  unknown.append("productTypes", "poster");
  assert.equal(productTypesFromForm(unknown), undefined);

  const file = new FormData();
  file.append("productTypes", new File(["x"], "design.png", { type: "image/png" }));
  assert.equal(productTypesFromForm(file), undefined);
});

test("older submissions that stored one product type still read as a list", () => {
  assert.deepEqual(designProductTypeIds({ productTypeId: "hoodie" }), ["hoodie"]);
  assert.deepEqual(designProductTypeIds({ productTypeId: "" }), []);
  assert.deepEqual(designProductTypeIds({}), []);
  assert.deepEqual(
    designProductTypeIds({ productTypeId: "t-shirt", productTypeIds: ["jacket", "mug"] }),
    ["jacket", "mug"],
  );
  assert.deepEqual(designProductTypeIds({ productTypeId: "mug", productTypeIds: [] }), []);
  assert.deepEqual(designProductTypeIds({ productTypeIds: ["cap", "cap", " beanie "] }), [
    "cap",
    "beanie",
  ]);
});

test("size lines name each selected type and stay hidden when nothing is selected", () => {
  assert.deepEqual(productTypeSizeLines([], "en"), []);
  assert.deepEqual(productTypeSizeLines(["nope"], "en"), []);
  assert.deepEqual(productTypeSizeLines(["tote-bag", "t-shirt", "mug"], "en"), [
    { id: "t-shirt", label: "T-shirt", sizes: "S · M · L · XL · 2XL" },
    { id: "tote-bag", label: "Tote bag", sizes: "One size" },
    { id: "mug", label: "Mug", sizes: "11oz · 15oz" },
  ]);
  const [cap] = productTypeSizeLines(["cap"], "ar");
  assert.equal(cap?.label, "قبعة");
  assert.equal(
    `${cap?.label}: ${translate("ar", "Sizes")}: ${cap?.sizes}`,
    "قبعة: المقاسات: One size",
  );
  const [tote] = productTypeSizeLines(["tote-bag"], "en");
  assert.equal(
    `${tote?.label}: ${translate("en", "Sizes")}: ${tote?.sizes}`,
    "Tote bag: Sizes: One size",
  );
});

test("suggested colours are the union of the selected types", () => {
  assert.deepEqual(suggestedColors([]), []);
  assert.deepEqual(
    suggestedColors(["mug", "tote-bag"]).map((color) => color.en),
    ["Black", "Cream", "White"],
  );
  assert.equal(
    suggestedColors(["mug"]).some((color) => color.en === "Navy"),
    false,
  );
  assert.equal(suggestedColors(["mug"])[0]?.ar, "أبيض");
});
