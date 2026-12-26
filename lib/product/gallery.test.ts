import assert from "node:assert/strict";
import test from "node:test";

import type { Image } from "@/lib/media/types";

import {
  clampGalleryIndex,
  galleryIndexAfterColorChange,
  isDesignCloseUpImage,
  isLifestyleImage,
  orderGalleryImages,
  orderGalleryMedia,
  selectedGalleryColorKey,
  stepGalleryIndex,
  type GalleryProduct,
} from "./gallery";

function image(url: string, altText: string): Image {
  return { altText, height: 1200, url, width: 1200 };
}

const colorOptions = [
  {
    name: "Color",
    values: [
      { image: "https://cdn.example/white.jpg", name: "White" },
      { image: "https://cdn.example/sand.jpg", name: "Sand" },
      { image: "https://cdn.example/grey.jpg", name: "Sport Grey" },
    ],
  },
];

test("lifestyle detection matches alt text or the filename", () => {
  assert.equal(isLifestyleImage(image("https://cdn.example/a.jpg", "Lifestyle shot")), true);
  assert.equal(
    isLifestyleImage(image("https://cdn.example/lifestyle-tafakkar-t-shirt.jpg", "Tafakkar")),
    true,
  );
  assert.equal(
    isLifestyleImage(
      image("https://cdn.example/model.jpg", "AI-generated model wearing the hoodie"),
    ),
    true,
  );
  assert.equal(isLifestyleImage(image("https://cdn.example/white.jpg", "White mockup")), false);
});

test("design close-up detection matches the catalog alt and filename", () => {
  assert.equal(isDesignCloseUpImage(image("https://cdn.example/art.png", "design close-up")), true);
  assert.equal(
    isDesignCloseUpImage(
      image("https://cdn.example/tafakkar-design.png", "Tafakkar calligraphy design"),
    ),
    true,
  );
  assert.equal(isDesignCloseUpImage(image("https://cdn.example/white.jpg", "White mockup")), false);
});

test("a colour-partitioned gallery leads with the selected mockup, then lifestyle, close-up, and details", () => {
  const product: GalleryProduct = {
    featuredImage: image("https://cdn.example/white.jpg", "White"),
    images: [
      image("https://cdn.example/white.jpg", "White"),
      image("https://cdn.example/sand.jpg", "Sand"),
      image("https://cdn.example/grey.jpg", "Sport Grey"),
      image("https://cdn.example/back.jpg", "Back view"),
      image("https://cdn.example/lifestyle-hoodie.jpg", "AI-generated model wearing the hoodie"),
      image("https://cdn.example/design.png", "design close-up"),
    ],
    options: colorOptions,
    title: "Rise Up",
  };

  assert.deepEqual(
    orderGalleryImages(product, { Color: "Sand", Size: "XL" }).map((item) => item.url),
    [
      "https://cdn.example/sand.jpg",
      "https://cdn.example/lifestyle-hoodie.jpg",
      "https://cdn.example/design.png",
      "https://cdn.example/back.jpg",
    ],
  );
});

test("other colourways stay out of the gallery so the swatch picker owns colour changes", () => {
  const product: GalleryProduct = {
    images: [
      image("https://cdn.example/white.jpg", "White"),
      image("https://cdn.example/sand.jpg", "Sand"),
      image("https://cdn.example/lifestyle.jpg", "Lifestyle"),
    ],
    options: colorOptions,
    title: "Rise Up",
  };
  const urls = orderGalleryImages(product, { Color: "White" }).map((item) => item.url);
  assert.equal(urls.includes("https://cdn.example/sand.jpg"), false);
  assert.deepEqual(urls, ["https://cdn.example/white.jpg", "https://cdn.example/lifestyle.jpg"]);
});

test("a single-colour product keeps the featured image first, then lifestyle and close-up", () => {
  const product: GalleryProduct = {
    featuredImage: image("https://cdn.example/front.jpg", "Front"),
    images: [
      image("https://cdn.example/back.jpg", "Back view"),
      image("https://cdn.example/front.jpg", "Front"),
      image("https://cdn.example/lifestyle-tee.jpg", "On a model"),
      image("https://cdn.example/design.png", "design close-up"),
    ],
    options: [{ name: "Size", values: [{ name: "M" }] }],
    title: "NYC Factory Tee",
  };

  assert.deepEqual(
    orderGalleryImages(product, { Size: "M" }).map((item) => item.url),
    [
      "https://cdn.example/front.jpg",
      "https://cdn.example/lifestyle-tee.jpg",
      "https://cdn.example/design.png",
      "https://cdn.example/back.jpg",
    ],
  );
});

test("videos follow the ordered images", () => {
  const product: GalleryProduct = {
    featuredImage: image("https://cdn.example/front.jpg", "Front"),
    images: [image("https://cdn.example/front.jpg", "Front")],
    options: [],
    title: "Sticker",
  };
  const media = orderGalleryMedia({
    product,
    selectedOptions: {},
    videos: [{ height: 720, previewImage: null, url: "https://cdn.example/clip.mp4", width: 720 }],
  });
  assert.deepEqual(
    media.map((item) => item.type),
    ["image", "video"],
  );
});

test("switching colour resets the active gallery index", () => {
  assert.equal(galleryIndexAfterColorChange(3, 5), 0);
  assert.equal(selectedGalleryColorKey(colorOptions, { Color: "Sand" }), "Sand");
  assert.equal(selectedGalleryColorKey(colorOptions, { Color: "White" }), "White");
});

test("gallery index helpers clamp and wrap", () => {
  assert.equal(clampGalleryIndex(-1, 4), 0);
  assert.equal(clampGalleryIndex(9, 4), 3);
  assert.equal(stepGalleryIndex(0, -1, 4), 3);
  assert.equal(stepGalleryIndex(3, 1, 4), 0);
  assert.equal(stepGalleryIndex(0, 1, 1), 0);
});
