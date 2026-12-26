import type { ExternalVideo, Image, Video } from "@/lib/media/types";

import type { SelectedOptions } from "./types";

export interface GalleryProduct {
  featuredImage?: Image | null;
  images: Image[];
  options: ReadonlyArray<{
    name: string;
    values: ReadonlyArray<{
      image?: string;
      name: string;
      swatch?: { color?: string; image?: string };
    }>;
  }>;
  title: string;
}

export type GalleryMediaItem =
  | { externalVideo: ExternalVideo; type: "externalVideo" }
  | { image: Image; type: "image" }
  | { type: "placeholder" }
  | { type: "video"; video: Video };

function isColorOption(option: {
  name: string;
  values: ReadonlyArray<{ swatch?: { color?: string; image?: string } }>;
}): boolean {
  return (
    option.values.some((value) => value.swatch?.color || value.swatch?.image) ||
    option.name.toLowerCase().includes("color")
  );
}

function findColorOption<
  T extends {
    name: string;
    values: ReadonlyArray<{ swatch?: { color?: string; image?: string } }>;
  },
>(options: readonly T[]): T | undefined {
  return options.find((option) => isColorOption(option));
}

function imageHaystack(image: Image): string {
  return `${image.altText ?? ""} ${image.url}`.toLowerCase();
}

function imagePath(url: string): string {
  try {
    return new URL(url).pathname.toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

/** Lifestyle shots: filename/alt contains lifestyle, or the catalog's on-model alt text. */
export function isLifestyleImage(image: Image): boolean {
  if (imageHaystack(image).includes("lifestyle")) return true;
  const alt = image.altText ?? "";
  return (
    /^ai-generated model/i.test(alt) || /\bmodel wearing\b/i.test(alt) || /\bworn by\b/i.test(alt)
  );
}

/** Design close-ups: alt contains "design close-up", or the catalog's design/artwork/calligraphy alt. */
export function isDesignCloseUpImage(image: Image): boolean {
  const alt = image.altText ?? "";
  if (/design close-up/i.test(alt)) return true;
  if (/\b(artwork|calligraphy|design)\b/i.test(alt)) return true;
  const path = imagePath(image.url);
  return path.includes("design") && !path.includes("lifestyle");
}

function colorImageUrls(options: GalleryProduct["options"]): Set<string> {
  const color = findColorOption(options);
  if (!color) return new Set();
  return new Set(
    color.values.map((value) => value.image).filter((url): url is string => Boolean(url)),
  );
}

function hasPartitionedColors(options: GalleryProduct["options"]): boolean {
  const color = findColorOption(options);
  if (!color || color.values.length <= 1) return false;
  return color.values.filter((value) => value.image).length > 1;
}

function selectedColorImages(product: GalleryProduct, selectedOptions: SelectedOptions): Image[] {
  const color = findColorOption(product.options);
  if (!color) return [];
  const value = color.values.find((entry) => entry.name === selectedOptions[color.name]);
  if (!value?.image) return [];
  const match = product.images.find((image) => image.url === value.image);
  return [
    match ?? {
      altText: product.title,
      height: 0,
      url: value.image,
      width: 0,
    },
  ];
}

function takeMatching(
  images: Image[],
  predicate: (image: Image) => boolean,
  seen: Set<string>,
): Image[] {
  const matched: Image[] = [];
  for (const image of images) {
    if (seen.has(image.url) || !predicate(image)) continue;
    seen.add(image.url);
    matched.push(image);
  }
  return matched;
}

/**
 * PDP gallery order:
 * selected colour (or featured) first, then lifestyle, then design close-up, then the rest.
 * Other colourways' mockups stay out of the rail; the swatch picker switches those.
 */
export function orderGalleryImages(
  product: GalleryProduct,
  selectedOptions: SelectedOptions,
): Image[] {
  const partitioned = hasPartitionedColors(product.options);
  const colorUrls = colorImageUrls(product.options);
  const seen = new Set<string>();
  const lead: Image[] = [];

  if (partitioned) {
    for (const image of selectedColorImages(product, selectedOptions)) {
      if (seen.has(image.url)) continue;
      seen.add(image.url);
      lead.push(image);
    }
  } else {
    const featured =
      (product.featuredImage &&
        product.images.find((image) => image.url === product.featuredImage?.url)) ||
      product.featuredImage ||
      product.images[0];
    if (featured) {
      seen.add(featured.url);
      lead.push(featured);
    }
  }

  const pool = product.images.filter((image) => {
    if (seen.has(image.url)) return false;
    if (partitioned && colorUrls.has(image.url)) return false;
    return true;
  });

  const lifestyle = takeMatching(pool, isLifestyleImage, seen);
  const closeUp = takeMatching(pool, isDesignCloseUpImage, seen);
  const rest = pool.filter((image) => !seen.has(image.url));
  return [...lead, ...lifestyle, ...closeUp, ...rest];
}

export function orderGalleryMedia({
  externalVideos = [],
  product,
  selectedOptions,
  videos = [],
}: {
  externalVideos?: ExternalVideo[];
  product: GalleryProduct;
  selectedOptions: SelectedOptions;
  videos?: Video[];
}): GalleryMediaItem[] {
  const images = orderGalleryImages(product, selectedOptions).map((image): GalleryMediaItem => ({
    image,
    type: "image",
  }));
  const items: GalleryMediaItem[] = [
    ...images,
    ...videos.map((video): GalleryMediaItem => ({ type: "video", video })),
    ...externalVideos.map((externalVideo): GalleryMediaItem => ({
      externalVideo,
      type: "externalVideo",
    })),
  ];
  return items.length > 0 ? items : [{ type: "placeholder" }];
}

export function galleryMediaKey(item: GalleryMediaItem): string {
  if (item.type === "externalVideo") return item.externalVideo.id;
  if (item.type === "image") return item.image.url;
  if (item.type === "video") return item.video.url;
  return "placeholder";
}

export function clampGalleryIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(Math.max(0, index), count - 1);
}

export function stepGalleryIndex(index: number, delta: number, count: number): number {
  if (count <= 1) return 0;
  return (index + delta + count * 10) % count;
}

/** Colour switches always return the shopper to the first slide of the new gallery. */
export function galleryIndexAfterColorChange(_index: number, _count: number): number {
  return 0;
}

export function selectedGalleryColorKey(
  options: GalleryProduct["options"],
  selectedOptions: SelectedOptions,
): string {
  const color = findColorOption(options);
  if (!color) return "";
  return selectedOptions[color.name] ?? "";
}
