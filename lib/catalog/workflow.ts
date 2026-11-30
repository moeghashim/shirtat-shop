import { getCategory } from "@/lib/collections/categories";
import { getProductType, supplierTag } from "@/lib/creators/product-types";
import { adminGraphql, ShopifyWriteError } from "@/lib/creators/shopify-admin";
import { signedAssetUrl } from "@/lib/creators/tokens";
import type { AppliedProduct, StoredFile } from "@/lib/creators/types";

import { suggestCategories } from "./categorize";
import { podMetafields } from "./pod";
import { priceForType, variantPrice } from "./pricing";
import { createPrintifyProduct, deletePrintifyProduct, skuFor } from "./printify";
import { ensureVariantImages } from "./shopify-media";
import { orderColors, planProductMedia } from "./variant-media";

/** The Shirtat studio's own designs use this designer handle. */
export const STUDIO_HANDLE = "shirtat";

export interface DraftInput {
  categoryId: string;
  colors: string[];
  descriptionAr: string;
  descriptionEn: string;
  designerHandle: string;
  designerName: string;
  extraTags?: string[];
  file: StoredFile;
  /** Optional per-type artwork, e.g. a poster version on a dark background. */
  fileByType?: Record<string, StoredFile>;
  title: string;
  typeId: string;
}

function esc(s: string): string {
  return s.replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );
}

/**
 * Workflow B, one product type: creates a Shopify DRAFT tagged category:<id> and designer:<handle>,
 * with the type's taxonomy category, Size × Color variants, one front mockup on each colour,
 * a design close-up image, and the type's retail price. A manual type is a Tapstitch draft
 * and does not create a Printify product.
 */
export async function createDraftForType(
  input: DraftInput,
): Promise<{ handle: string; id: string; imageWarning?: string; printifyProductId?: string }> {
  const type = getProductType(input.typeId);
  const category = getCategory(input.categoryId);
  if (!type || !priceForType(input.typeId))
    throw new ShopifyWriteError(`Unknown product type ${input.typeId}`);
  if (!category) throw new ShopifyWriteError(`Unknown category ${input.categoryId}`);
  const allowed = new Set(type.colors.map((c) => c.en));
  const colors = input.colors.filter((c) => allowed.has(c));
  if (colors.length === 0) colors.push(type.colors[0]!.en);
  const file = input.fileByType?.[type.id] ?? input.file;
  const imageUrl = signedAssetUrl(file.pathname, 6 * 3600);
  const title = `${input.title} ${type.labelEn}`;
  const descriptionHtml = [
    input.descriptionEn && `<p>${esc(input.descriptionEn)}</p>`,
    input.descriptionAr && `<p dir="rtl" lang="ar">${esc(input.descriptionAr)}</p>`,
    `<p>Design by ${esc(input.designerName)}.</p>`,
  ]
    .filter(Boolean)
    .join("\n");

  // 1. Printify product first (when enabled), so the Shopify variants can carry its variant SKUs.
  // Jackets are Tapstitch-only: a Printify product would be the wrong blank.
  const printify = type.manual
    ? null
    : await createPrintifyProduct({
        colors,
        description: [input.descriptionEn, input.descriptionAr].filter(Boolean).join("\n\n"),
        imageUrl,
        sizes: type.sizes,
        title,
        typeId: type.id,
      });

  const isImage = file.contentType === "image/png" || file.contentType === "image/jpeg";
  const orderedColors = orderColors(colors, printify?.mockups ?? []);
  const designUrl = isImage ? await designFileUrl(file) : undefined;
  const mediaPlan = planProductMedia({
    colors,
    designUrl,
    mockups: printify?.mockups ?? [],
  });
  const media = mediaPlan.files.map((item) => ({
    alt: item.alt,
    contentType: "IMAGE",
    originalSource: item.originalSource,
  }));
  const extra = (input.extraTags ?? []).filter((t) => {
    const l = t.toLowerCase();
    return !l.startsWith("category:") && !l.startsWith("designer:") && !l.startsWith("creator:");
  });
  try {
    const data = await adminGraphql<{
      productSet: {
        product: { handle: string; id: string } | null;
        userErrors: { message: string }[];
      };
    }>(
      `mutation CreateDraft($input: ProductSetInput!) {
        productSet(synchronous: true, input: $input) { product { id handle } userErrors { field message } }
      }`,
      {
        input: {
          category: type.category,
          descriptionHtml,
          files: media,
          metafields: [
            ...(printify
              ? [
                  {
                    key: "printify_product_id",
                    namespace: "shirtat",
                    type: "single_line_text_field",
                    value: printify.id,
                  },
                ]
              : []),
            ...podMetafields({
              designFileUrl: designUrl ?? (await designFileUrl(file)),
              pod: type.manual ? ["Tapstitch"] : ["Printify"],
              podProductId: printify?.id,
              typeId: type.id,
            }),
          ],
          productOptions: [
            { name: "Size", values: type.sizes.map((name) => ({ name })) },
            { name: "Color", values: orderedColors.map((name) => ({ name })) },
          ],
          productType: type.productType,
          status: "DRAFT",
          tags: [
            // Admin's pick first, plus any other categories the design matches (multi-category).
            ...[
              ...new Set([
                category.id,
                ...suggestCategories(
                  [input.title, input.descriptionEn, input.descriptionAr, ...extra].join(" "),
                ).categoryIds,
              ]),
            ].map((id) => `category:${id}`),
            `designer:${input.designerHandle}`,
            supplierTag(type),
            ...extra,
          ].slice(0, 20),
          title,
          variants: orderedColors.flatMap((color) =>
            type.sizes.map((size) => {
              const pid = printify?.variantIds[`${color}|${size}`];
              return {
                inventoryItem: {
                  tracked: false,
                  ...(printify && pid ? { sku: skuFor(printify.id, pid) } : {}),
                },
                inventoryPolicy: "CONTINUE",
                optionValues: [
                  { name: size, optionName: "Size" },
                  { name: color, optionName: "Color" },
                ],
                price: variantPrice(type.id, color, size) ?? priceForType(type.id)!,
              };
            }),
          ),
          vendor: "Shirtat",
        },
      },
    );
    const err = data.productSet.userErrors[0];
    if (err || !data.productSet.product)
      throw new ShopifyWriteError(err?.message ?? "Product not created");
    let imageWarning: string | undefined;
    try {
      imageWarning = await ensureVariantImages(data.productSet.product.id);
    } catch (error) {
      imageWarning = error instanceof Error ? error.message : "Could not attach variant images";
    }
    return { ...data.productSet.product, imageWarning, printifyProductId: printify?.id };
  } catch (e) {
    if (printify) await deletePrintifyProduct(printify.id).catch(() => undefined);
    throw e;
  }
}

/** Copies the print-ready file into Shopify Files and returns its CDN URL (falls back to a long-lived signed URL). */
async function designFileUrl(file: StoredFile): Promise<string> {
  const fallback = signedAssetUrl(file.pathname, 5 * 365 * 24 * 3600);
  try {
    const created = await adminGraphql<{ fileCreate: { files: { id: string }[] } }>(
      `mutation F($files: [FileCreateInput!]!) { fileCreate(files: $files) { files { id } userErrors { message } } }`,
      {
        files: [
          {
            alt: `Design file: ${file.name}`,
            contentType: "IMAGE",
            originalSource: signedAssetUrl(file.pathname, 3600),
          },
        ],
      },
    );
    const id = created.fileCreate.files[0]?.id;
    if (!id) return fallback;
    for (let i = 0; i < 8; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      const d = await adminGraphql<{ node: { image?: { url: string } | null } | null }>(
        `query N($id: ID!) { node(id: $id) { ... on MediaImage { image { url } } } }`,
        { id },
      );
      if (d.node?.image?.url) return d.node.image.url.split("?")[0]!;
    }
  } catch (e) {
    console.error("[POD] design file upload failed", e);
  }
  return fallback;
}

/** Workflow B: apply one design to several product types/colours; one Shopify draft per type. */
export async function applyDesign(
  base: Omit<DraftInput, "colors" | "typeId">,
  items: { colors: string[]; typeId: string }[],
): Promise<AppliedProduct[]> {
  const out: AppliedProduct[] = [];
  for (const item of items) {
    const price = priceForType(item.typeId) ?? "";
    try {
      const p = await createDraftForType({ ...base, ...item });
      out.push({
        ...item,
        imageWarning: p.imageWarning,
        price,
        shopifyProductHandle: p.handle,
        shopifyProductId: p.id,
        status: "draft",
      });
    } catch (e) {
      out.push({
        ...item,
        error: e instanceof Error ? e.message : "Failed",
        price,
        status: "failed",
      });
    }
  }
  return out;
}
