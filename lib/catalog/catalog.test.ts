import assert from "node:assert/strict";
import test from "node:test";

import { getProductType, PRODUCT_TYPES, supplierTag } from "@/lib/creators/product-types";
import { localizeOptionValue, localizeProductTitle } from "@/lib/i18n/product";

import { PRODUCTION_NOTES } from "./pod";
import {
  SUPPLIER_CATALOG,
  baseCost,
  catalogProduct,
  priceForType,
  retailPrice,
  variantPrice,
} from "./pricing";
import { placementFor } from "./printify";

const TYPE_IDS = [
  "baby-bodysuit",
  "beanie",
  "cap",
  "hoodie",
  "jacket",
  "kids-t-shirt",
  "mug",
  "print",
  "sticker",
  "sweatshirt",
  "t-shirt",
  "tote-bag",
] as const;

test("designers can choose every product type the shop sells", () => {
  assert.deepEqual(
    PRODUCT_TYPES.map((type) => type.id),
    [
      "t-shirt",
      "hoodie",
      "sweatshirt",
      "tote-bag",
      "print",
      "mug",
      "cap",
      "beanie",
      "kids-t-shirt",
      "baby-bodysuit",
      "sticker",
      "jacket",
    ],
  );
  assert.equal(getProductType("mug")?.labelAr, "كوب");
  assert.equal(getProductType("cap")?.labelAr, "قبعة");
  assert.equal(getProductType("beanie")?.labelAr, "طاقية");
  assert.equal(getProductType("kids-t-shirt")?.labelEn, "Kids T-Shirt");
  assert.equal(getProductType("baby-bodysuit")?.labelAr, "بدلة رضيع");
  assert.equal(getProductType("sticker")?.labelAr, "ملصق");
  assert.equal(getProductType("jacket")?.labelAr, "جاكيت");
});

test("mug reuses the US catalog and leaves the EU mug for custom orders", () => {
  assert.equal(catalogProduct("mug"), SUPPLIER_CATALOG["mug-us"]);
  assert.equal(catalogProduct("mug")?.blueprintId, 478);
  assert.equal(catalogProduct("mug")?.providerId, 99);
  assert.equal(SUPPLIER_CATALOG["mug-eu"]?.blueprintId, 441);
  assert.equal(SUPPLIER_CATALOG["mug-eu"]?.providerId, 30);
  assert.equal(variantPrice("mug", "White", "11oz"), "15.99");
  assert.equal(variantPrice("mug", "White", "15oz"), "18.99");
  assert.equal(catalogProduct("mug")?.variants.White?.["11oz"]?.id, 65216);
  assert.equal(catalogProduct("mug")?.variants.White?.["15oz"]?.id, 104692);
  assert.equal(priceForType("mug"), retailPrice(baseCost("mug")!));
});

test("caps, kids tees and baby bodysuits use the live retail price", () => {
  assert.equal(priceForType("cap"), "38.99");
  assert.notEqual(priceForType("cap"), retailPrice(baseCost("cap")!));
  assert.equal(variantPrice("cap", "Navy", "One size"), "38.99");
  assert.equal(catalogProduct("cap")?.variants.Black?.["One size"]?.id, 105372);
  assert.equal(catalogProduct("cap")?.variants.Navy?.["One size"]?.id, 105377);
  assert.equal(catalogProduct("cap")?.variants.Stone?.["One size"]?.id, 105380);
  assert.equal(priceForType("kids-t-shirt"), "22.99");
  assert.equal(variantPrice("kids-t-shirt", "Maroon", "XL"), "22.99");
  assert.equal(catalogProduct("kids-t-shirt")?.variants.Black?.S?.id, 61515);
  assert.equal(catalogProduct("kids-t-shirt")?.variants.Navy?.XL?.id, 64356);
  assert.equal(priceForType("baby-bodysuit"), "19.99");
  assert.equal(catalogProduct("baby-bodysuit")?.variants.Black?.["NB (0-3M)"]?.id, 62357);
  assert.equal(catalogProduct("baby-bodysuit")?.variants.Navy?.["24M"]?.id, 31535);
});

test("beanie and sticker prices stay on cost times three", () => {
  assert.equal(priceForType("beanie"), "45.99");
  assert.equal(priceForType("beanie"), retailPrice(15.26));
  assert.equal(catalogProduct("beanie")?.variants.White?.["One size"]?.id, 116433);
  assert.equal(variantPrice("sticker", "White", '2" × 2"'), "4.99");
  assert.equal(variantPrice("sticker", "White", '3" × 3"'), "4.99");
  assert.equal(variantPrice("sticker", "White", '4" × 4"'), "6.99");
  assert.equal(variantPrice("sticker", "White", '6" × 6"'), "6.99");
  assert.equal(catalogProduct("sticker")?.variants.White?.['2" × 2"']?.id, 45748);
  assert.equal(catalogProduct("sticker")?.blueprintId, 400);
});

test("a jacket is a Tapstitch draft and has no Printify blueprint", () => {
  const jacket = getProductType("jacket");
  assert.equal(jacket?.manual, true);
  assert.equal(jacket && supplierTag(jacket), "supplier:tapstitch");
  assert.equal(catalogProduct("jacket"), undefined);
  assert.equal(priceForType("jacket"), "65.99");
  assert.equal(SUPPLIER_CATALOG.jacket, undefined);
  assert.throws(() => placementFor("jacket"), /No print placement/);
  assert.match(PRODUCTION_NOTES.jacket ?? "", /Tapstitch/);
  assert.match(PRODUCTION_NOTES.jacket ?? "", /Printify/);
  for (const id of TYPE_IDS) {
    if (id === "jacket") continue;
    const type = getProductType(id);
    assert.equal(type && supplierTag(type), "supplier:printify");
    assert.equal(catalogProduct(id)?.providerId != null, true);
  }
});

test("each Printify type has its own placement", () => {
  assert.deepEqual(placementFor("mug"), {
    decoration: "sublimation",
    position: "front",
    scale: 0.4,
    x: 0.25,
    y: 0.5,
  });
  assert.deepEqual(placementFor("cap"), {
    decoration: "embroidery",
    position: "front",
    scale: 1,
    x: 0.5,
    y: 0.5,
  });
  assert.equal(placementFor("beanie").decoration, "embroidery");
  assert.equal(placementFor("beanie").scale, 1);
  assert.deepEqual(placementFor("kids-t-shirt"), {
    decoration: "dtg",
    position: "front",
    scale: 0.42,
    x: 0.5,
    y: 0.42,
  });
  assert.equal(placementFor("baby-bodysuit").decoration, "dtg");
  assert.equal(placementFor("sticker").decoration, "uv");
  assert.equal(placementFor("sticker").scale, 1);
  assert.equal(placementFor("t-shirt").scale, 0.8);
  assert.equal(placementFor("print").scale, 1);
  assert.match(PRODUCTION_NOTES["kids-t-shirt"] ?? "", /0\.42/);
  assert.match(PRODUCTION_NOTES.mug ?? "", /0\.25/);
});

test("new type names and sizes have Arabic labels", () => {
  assert.equal(localizeProductTitle("Al Adab (الأدب) Kids T-Shirt", "ar"), "تيشيرت أطفال «الأدب»");
  assert.equal(localizeProductTitle("Al-Jamal (الجمال) Sticker", "ar"), "ملصق «الجمال»");
  assert.equal(localizeProductTitle("Rise Up (ارتقوا) Beanie", "ar"), "طاقية «ارتقوا»");
  assert.equal(localizeProductTitle("Bayni (ليت) Jacket", "ar"), "جاكيت «ليت»");
  assert.equal(localizeOptionValue("Size", '2" × 2"', "ar"), "2 × 2 إنش");
  assert.equal(localizeOptionValue("Size", "11oz", "ar"), "11 أونصة");
  assert.equal(localizeOptionValue("Size", "NB (0-3M)", "ar"), "حديث الولادة (0–3 أشهر)");
});
