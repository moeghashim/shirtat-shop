import { adminGraphql } from "@/lib/creators/shopify-admin";

import {
  type MediaNode,
  type VariantNode,
  featuredMediaId,
  hasDesignCloseUp,
  mediaStillProcessing,
  mediaToAppend,
  missingVariantColors,
  variantImageWarning,
} from "./variant-media";

interface ProductImageSnapshot {
  media: MediaNode[];
  variants: VariantNode[];
}

const PRODUCT_IMAGES = `query ProductImages($id: ID!, $cursor: String) {
  product(id: $id) {
    media(first: 50) {
      nodes { alt id status }
    }
    options {
      name
      optionValues { name }
    }
    variants(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        media(first: 1) { nodes { id } }
        selectedOptions { name value }
      }
    }
  }
}`;

interface ProductImagesData {
  product: {
    media: { nodes: { alt: string | null; id: string; status: string }[] };
    options: { name: string; optionValues: { name: string }[] }[];
    variants: {
      nodes: {
        id: string;
        media: { nodes: { id: string }[] };
        selectedOptions: { name: string; value: string }[];
      }[];
      pageInfo: { endCursor: string | null; hasNextPage: boolean };
    };
  } | null;
}

function colorOf(options: { name: string; value: string }[]): string {
  return options.find((option) => /colou?r/i.test(option.name))?.value ?? "";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readProductImages(
  productId: string,
): Promise<ProductImageSnapshot & { colors: string[] }> {
  const media: MediaNode[] = [];
  const variants: VariantNode[] = [];
  let colors: string[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < 5; page++) {
    const data: ProductImagesData = await adminGraphql<ProductImagesData>(PRODUCT_IMAGES, {
      cursor,
      id: productId,
    });
    const product = data.product;
    if (!product) throw new Error("Shopify product was not found");
    if (page === 0) {
      media.push(
        ...product.media.nodes.map((node) => ({
          alt: node.alt ?? "",
          id: node.id,
          status: node.status,
        })),
      );
      const colorOption = product.options.find((option) => /colou?r/i.test(option.name));
      colors = colorOption?.optionValues.map((value) => value.name) ?? [];
    }
    for (const variant of product.variants.nodes) {
      variants.push({
        color: colorOf(variant.selectedOptions),
        id: variant.id,
        mediaCount: variant.media.nodes.length,
      });
    }
    if (!product.variants.pageInfo.hasNextPage) break;
    cursor = product.variants.pageInfo.endCursor;
  }
  return { colors, media, variants };
}

function warningFor(
  snapshot: ProductImageSnapshot & { colors: string[] },
  extra?: string,
): string | undefined {
  const missingColors = missingVariantColors(snapshot.colors, snapshot.variants);
  const missingCloseUp = !hasDesignCloseUp(snapshot.media);
  const processing =
    (missingColors.length > 0 || missingCloseUp) && mediaStillProcessing(snapshot.media)
      ? "Variant images are still processing. صور المتغيرات ما زالت تُعالج."
      : undefined;
  return variantImageWarning({
    extra: [processing, extra].filter(Boolean).join(" ") || undefined,
    missingCloseUp,
    missingColors,
  });
}

async function appendVariantMedia(
  productId: string,
  pairs: { mediaIds: string[]; variantId: string }[],
): Promise<void> {
  for (let index = 0; index < pairs.length; index += 25) {
    const variantMedia = pairs.slice(index, index + 25);
    const data = await adminGraphql<{
      productVariantAppendMedia: { userErrors: { message: string }[] };
    }>(
      `mutation AttachVariantMedia($productId: ID!, $variantMedia: [ProductVariantAppendMediaInput!]!) {
        productVariantAppendMedia(productId: $productId, variantMedia: $variantMedia) {
          userErrors { message }
        }
      }`,
      { productId, variantMedia },
    );
    const errors = data.productVariantAppendMedia.userErrors.filter(
      (error) => !/already/i.test(error.message),
    );
    if (errors[0]) throw new Error(errors[0].message);
  }
}

async function reorderFeatured(productId: string, media: MediaNode[]): Promise<void> {
  const featured = featuredMediaId(media);
  if (!featured) return;
  const closeUp = media.find(
    (node) => node.status === "READY" && /design close-up/i.test(node.alt),
  );
  const moves = [{ id: featured, newPosition: "0" }];
  if (closeUp && closeUp.id !== featured) moves.push({ id: closeUp.id, newPosition: "1" });
  await adminGraphql(
    `mutation Reorder($id: ID!, $moves: [MoveInput!]!) {
      productReorderMedia(id: $id, moves: $moves) { mediaUserErrors { message } }
    }`,
    { id: productId, moves },
  );
}

/**
 * External images stay PROCESSING after productSet. Variant media can be appended only once
 * each colour's front mockup is READY.
 */
export async function ensureVariantImages(productId: string): Promise<string | undefined> {
  const started = Date.now();
  let extra: string | undefined;
  let snapshot: (ProductImageSnapshot & { colors: string[] }) | undefined;
  while (Date.now() - started < 30_000) {
    try {
      snapshot = await readProductImages(productId);
    } catch (error) {
      extra = error instanceof Error ? error.message : "Shopify image check failed";
      await sleep(2_000);
      continue;
    }
    const pairs = mediaToAppend(snapshot.media, snapshot.variants);
    if (pairs.length) {
      try {
        await appendVariantMedia(productId, pairs);
      } catch (error) {
        extra = error instanceof Error ? error.message : "Could not attach variant images";
      }
      await sleep(1_000);
      continue;
    }
    const warning = warningFor(snapshot, extra);
    if (!warning || !mediaStillProcessing(snapshot.media)) {
      await reorderFeatured(productId, snapshot.media).catch(() => undefined);
      return warning;
    }
    await sleep(2_000);
  }
  if (!snapshot) return extra ?? "Shopify image check failed";
  await reorderFeatured(productId, snapshot.media).catch(() => undefined);
  return warningFor(snapshot, extra);
}

/** Colours that still have no variant image, for the owner publish step. */
export async function variantImageWarningForProduct(
  productId: string,
): Promise<string | undefined> {
  return warningFor(await readProductImages(productId));
}
