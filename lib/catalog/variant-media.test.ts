import assert from "node:assert/strict";
import test from "node:test";

import {
  DESIGN_CLOSE_UP_ALT,
  type PrintifyImage,
  featuredMediaId,
  hasDesignCloseUp,
  mediaToAppend,
  missingVariantColors,
  mockupAlt,
  mockupAltIsHoverImage,
  orderColors,
  planProductMedia,
  preferredFeaturedColor,
  selectFrontMockups,
  variantImageWarning,
} from "./variant-media";

const COLORS = ["White", "Black", "Navy", "Sand", "Olive", "Maroon", "Natural", "Soft Cream"];

function variantIdsFor(colors: string[]): Record<string, number> {
  const ids: Record<string, number> = {};
  colors.forEach((color, colorIndex) => {
    for (const [sizeIndex, size] of ["S", "M", "L"].entries()) {
      ids[`${color}|${size}`] = colorIndex * 10 + sizeIndex + 1;
    }
  });
  return ids;
}

function angles(colors: string[], ids: Record<string, number>): PrintifyImage[] {
  const images: PrintifyImage[] = [];
  for (const color of colors) {
    const variant_ids = Object.entries(ids)
      .filter(([key]) => key.startsWith(`${color}|`))
      .map(([, id]) => id);
    for (const position of ["back", "other", "front"]) {
      images.push({
        is_default: position === "back",
        is_selected_for_publishing: true,
        position,
        src: `https://images.printify.com/${color}-${position}.jpg`,
        variant_ids,
      });
    }
  }
  return images;
}

test("every colour keeps its front mockup when Printify returns several angles", () => {
  const ids = variantIdsFor(COLORS);
  const selected = selectFrontMockups(angles(COLORS, ids), ids, COLORS);
  assert.deepEqual(
    selected.map((mockup) => mockup.color),
    COLORS,
  );
  assert.ok(selected.every((mockup) => mockup.src.endsWith("-front.jpg")));
  assert.equal(selected.length > 6, true);
});

test("fronts-only selection waits out back shots that arrive first", () => {
  const ids = variantIdsFor(["White", "Black"]);
  const images: PrintifyImage[] = [
    {
      position: "back",
      src: "https://images.printify.com/white-back.jpg",
      variant_ids: [ids["White|S"]!],
    },
    {
      position: "front",
      src: "https://images.printify.com/black-front.jpg",
      variant_ids: [ids["Black|S"]!],
    },
  ];
  assert.deepEqual(selectFrontMockups(images, ids, ["White", "Black"], true), [
    { color: "Black", src: "https://images.printify.com/black-front.jpg" },
  ]);
  assert.deepEqual(
    selectFrontMockups(images, ids, ["White", "Black"]).map((mockup) => mockup.color),
    ["White", "Black"],
  );
});

test("a shot that covers more than one colour is not used as a colour mockup", () => {
  const ids = variantIdsFor(["White", "Black"]);
  const images: PrintifyImage[] = [
    {
      position: "front",
      src: "https://images.printify.com/shared.jpg",
      variant_ids: Object.values(ids),
    },
    {
      position: "front",
      src: "https://images.printify.com/black.jpg",
      variant_ids: [ids["Black|S"]!, ids["Black|M"]!, ids["Black|L"]!],
    },
  ];
  const selected = selectFrontMockups(images, ids, ["White", "Black"]);
  assert.deepEqual(selected, [{ color: "Black", src: "https://images.printify.com/black.jpg" }]);
});

test("the featured colour is black when it is offered, otherwise the first non-white", () => {
  assert.equal(preferredFeaturedColor(["White", "Sand", "Black"]), "Black");
  assert.equal(preferredFeaturedColor(["White", "Sand", "Navy"]), "Sand");
  assert.equal(preferredFeaturedColor(["White paper"]), "White paper");
  assert.deepEqual(orderColors(["White", "Sand", "Navy"]), ["Sand", "White", "Navy"]);
});

test("the design close-up sits second and mockup alts are not the card hover", () => {
  const mockups = COLORS.map((color) => ({
    color,
    src: `https://images.printify.com/${color}.jpg`,
  }));
  const plan = planProductMedia({
    colors: COLORS,
    designUrl: "https://cdn.shopify.com/design.png",
    mockups,
  });
  assert.equal(plan.files[0]?.alt, mockupAlt("Black"));
  assert.equal(plan.files[1]?.alt, DESIGN_CLOSE_UP_ALT);
  assert.equal(plan.files.length, COLORS.length + 1);
  assert.equal(plan.files[1]?.originalSource, "https://cdn.shopify.com/design.png");
  assert.equal(HOVER_SAFE(plan.files[0]!.alt), false);
  assert.equal(HOVER_SAFE(DESIGN_CLOSE_UP_ALT), true);
  assert.equal(mockupAltIsHoverImage("Black"), false);
  for (const color of COLORS) {
    assert.equal(plan.variantSources[color]?.originalSource.endsWith(`${color}.jpg`), true);
    assert.notEqual(plan.variantSources[color]?.alt, DESIGN_CLOSE_UP_ALT);
  }
});

test("a single colour with no mockup uses the design file on its variants", () => {
  const plan = planProductMedia({
    colors: ["White paper"],
    designUrl: "https://cdn.shopify.com/poster.png",
    mockups: [],
  });
  assert.equal(plan.files[0]?.alt, DESIGN_CLOSE_UP_ALT);
  assert.equal(
    plan.variantSources["White paper"]?.originalSource,
    "https://cdn.shopify.com/poster.png",
  );
});

test("a white mug or sticker keeps one front mockup across its sizes", () => {
  const ids = { "White|11oz": 65216, "White|15oz": 104692 };
  const images: PrintifyImage[] = [
    {
      position: "front",
      src: "https://images.printify.com/mug-front.jpg",
      variant_ids: [65216, 104692],
    },
  ];
  assert.deepEqual(selectFrontMockups(images, ids, ["White"], true), [
    { color: "White", src: "https://images.printify.com/mug-front.jpg" },
  ]);
  const plan = planProductMedia({
    colors: ["White"],
    designUrl: "https://cdn.shopify.com/design.png",
    mockups: selectFrontMockups(images, ids, ["White"], true),
  });
  assert.equal(plan.files[0]?.alt, mockupAlt("White"));
  assert.equal(plan.files[1]?.alt, DESIGN_CLOSE_UP_ALT);
  assert.equal(plan.variantSources.White?.alt, mockupAlt("White"));
  const media = [
    { alt: mockupAlt("White"), id: "gid://shopify/MediaImage/1", status: "READY" },
    { alt: DESIGN_CLOSE_UP_ALT, id: "gid://shopify/MediaImage/2", status: "READY" },
  ];
  const variants = [
    { color: "White", id: "gid://shopify/ProductVariant/11", mediaCount: 0 },
    { color: "White", id: "gid://shopify/ProductVariant/15", mediaCount: 0 },
  ];
  assert.equal(mediaToAppend(media, variants).length, 2);
  assert.equal(featuredMediaId(media), "gid://shopify/MediaImage/1");
  assert.deepEqual(
    missingVariantColors(
      ["White"],
      variants.map((variant) => ({ ...variant, mediaCount: 1 })),
    ),
    [],
  );
  assert.equal(variantImageWarning({ missingCloseUp: false, missingColors: [] }), undefined);
});

test("a one-colour product with no mockup attaches the design close-up", () => {
  const media = [{ alt: DESIGN_CLOSE_UP_ALT, id: "gid://shopify/MediaImage/9", status: "READY" }];
  const variants = [{ color: "White paper", id: "gid://shopify/ProductVariant/p", mediaCount: 0 }];
  assert.deepEqual(mediaToAppend(media, variants), [
    { mediaIds: ["gid://shopify/MediaImage/9"], variantId: "gid://shopify/ProductVariant/p" },
  ]);
});

test("ready front mockups are attached to every size that still has no image", () => {
  const media = [
    { alt: mockupAlt("Black"), id: "gid://shopify/MediaImage/1", status: "READY" },
    { alt: mockupAlt("White"), id: "gid://shopify/MediaImage/2", status: "PROCESSING" },
    { alt: DESIGN_CLOSE_UP_ALT, id: "gid://shopify/MediaImage/3", status: "READY" },
  ];
  const variants = [
    { color: "Black", id: "gid://shopify/ProductVariant/s", mediaCount: 0 },
    { color: "Black", id: "gid://shopify/ProductVariant/m", mediaCount: 1 },
    { color: "White", id: "gid://shopify/ProductVariant/w", mediaCount: 0 },
  ];
  assert.deepEqual(mediaToAppend(media, variants), [
    { mediaIds: ["gid://shopify/MediaImage/1"], variantId: "gid://shopify/ProductVariant/s" },
  ]);
  assert.deepEqual(missingVariantColors(["Black", "White"], variants), ["White"]);
  assert.equal(hasDesignCloseUp(media), true);
  assert.equal(featuredMediaId(media), "gid://shopify/MediaImage/1");
});

test("the owner warning names the colours in English and Arabic", () => {
  const warning = variantImageWarning({
    missingCloseUp: true,
    missingColors: ["Sand", "Navy"],
  });
  assert.match(warning ?? "", /Sand, Navy/);
  assert.match(warning ?? "", /ألوان بلا صورة على المتغير/);
  assert.match(warning ?? "", /design close-up/);
  assert.match(warning ?? "", /صورة تفاصيل التصميم غير موجودة/);
  assert.equal(variantImageWarning({ missingCloseUp: false, missingColors: [] }), undefined);
});

function HOVER_SAFE(alt: string): boolean {
  return /\b(design|artwork|calligraphy)\b/i.test(alt);
}
