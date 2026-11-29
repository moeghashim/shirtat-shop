import type { CreatorRecord } from "./types";

/** Free-shipping code already in Shopify. Designer codes combine with it. */
export const DESIGNER_FREE_SHIPPING_CODE = "FREESHIP";

const DESIGNER_RATE = 0.15;
/** Handle stem, then 15, with the same collision suffixes used at creation. */
const DESIGNER_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{1,38}15(?:A|2)?$/;

export class DiscountCodeTakenError extends Error {}

export interface DesignerDiscount {
  allItems: boolean;
  basic: boolean;
  code: string;
  id: string;
  percentage: number;
  redeemCodeId: string;
  shippingDiscounts: boolean;
  usageCount: number;
}

export interface DiscountClient {
  create(code: string, handle: string): Promise<DesignerDiscount>;
  get(id: string): Promise<DesignerDiscount | null>;
  lookup(code: string): Promise<DesignerDiscount | null>;
  rename(id: string, code: string): Promise<DesignerDiscount>;
}

export interface CodeOrderLine {
  discountCodes?: readonly string[];
  netUsd: number;
  orderId?: string;
  refundedUsd: number;
}

/** `FADI` → `FADI15`, then `FADI15A`, then `FADI152`. */
export function codeCandidates(handle: string): string[] {
  const stem = handle.toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if (stem.length < 2) return [];
  return [`${stem}15`, `${stem}15A`, `${stem}152`];
}

export function mightBeDesignerCode(code: string): boolean {
  return DESIGNER_CODE_PATTERN.test(code.trim().toUpperCase());
}

/** A 15% basic code. Shopify stores the rate as 0.15; 15 is accepted so a linked code is not recreated. */
export function isDesignerDiscount(discount: DesignerDiscount): boolean {
  const rate = discount.percentage;
  const fifteen = Math.abs(rate - DESIGNER_RATE) < 0.001 || Math.abs(rate - 15) < 0.001;
  return discount.basic && fifteen;
}

export function designerDiscountInput(code: string, handle: string, startsAt: string) {
  return {
    appliesOncePerCustomer: false,
    code,
    combinesWith: {
      orderDiscounts: false,
      productDiscounts: false,
      shippingDiscounts: true,
    },
    customerGets: {
      items: { all: true },
      value: { percentage: DESIGNER_RATE },
    },
    // Admin API 2025-01. `context` is the newer name for the same "all customers" selection.
    customerSelection: { all: true },
    endsAt: null,
    startsAt,
    title: `Designer ${handle} 15%`,
    usageLimit: null,
  };
}

export function discountAdminUrl(discountId: string, shopHandle: string): string {
  const id = discountId.split("/").pop() || discountId;
  return `https://admin.shopify.com/store/${shopHandle}/discounts/${id}`;
}

export function needsDesignerDiscount(creator: CreatorRecord): boolean {
  if (creator.status !== "approved" || !creator.handle) return false;
  return Boolean(creator.discountError || !creator.discountCode || !creator.discountId);
}

/**
 * Orders that used the follower code, including products that are not this designer's.
 * This is not commission: earnings stay on product tags.
 */
export function referralFromLines(
  lines: readonly CodeOrderLine[],
  code: string | undefined,
): { codeNetSales: number; codeUses: number } {
  if (!code) return { codeNetSales: 0, codeUses: 0 };
  const wanted = code.toUpperCase();
  const orders = new Map<string, number>();
  for (const line of lines) {
    const used = (line.discountCodes ?? []).some((entry) => entry.toUpperCase() === wanted);
    if (!used) continue;
    const id = line.orderId || "order";
    orders.set(id, (orders.get(id) ?? 0) + line.netUsd - line.refundedUsd);
  }
  let codeNetSales = 0;
  for (const net of orders.values()) codeNetSales += net;
  return { codeNetSales, codeUses: orders.size };
}

/** Append FREESHIP only when Shopify has applied a designer-shaped code and FREESHIP is not already on the cart. */
export function codesWithDesignerShipping(
  codes: readonly { applicable: boolean; code: string }[],
): string[] {
  const values = codes.map((entry) => entry.code);
  const hasShipping = values.some((code) => code.toUpperCase() === DESIGNER_FREE_SHIPPING_CODE);
  const applied = codes.some((entry) => entry.applicable && mightBeDesignerCode(entry.code));
  if (hasShipping || !applied) return values;
  return [...values, DESIGNER_FREE_SHIPPING_CODE];
}

function assignDiscount(creator: CreatorRecord, discount: DesignerDiscount): void {
  creator.discountCode = discount.code.toUpperCase();
  creator.discountError = undefined;
  creator.discountId = discount.id;
  creator.discountRedeemCodeId = discount.redeemCodeId || undefined;
}

async function claimCandidate(
  creator: CreatorRecord,
  client: DiscountClient,
  code: string,
  handle: string,
): Promise<"blocked" | "claimed"> {
  const existing = await client.lookup(code);
  if (existing) {
    if (!isDesignerDiscount(existing)) return "blocked";
    assignDiscount(creator, existing);
    return "claimed";
  }
  try {
    assignDiscount(creator, await client.create(code, handle));
    return "claimed";
  } catch (error) {
    if (!(error instanceof DiscountCodeTakenError)) throw error;
    const raced = await client.lookup(code);
    if (!raced || !isDesignerDiscount(raced)) return "blocked";
    assignDiscount(creator, raced);
    return "claimed";
  }
}

/** Keep a code followers already have. Rename only when Shopify reports zero uses. */
async function renameIfUnused(
  creator: CreatorRecord,
  client: DiscountClient,
  node: DesignerDiscount,
  candidates: string[],
): Promise<void> {
  if (node.usageCount > 0 || candidates.includes(node.code.toUpperCase())) {
    assignDiscount(creator, node);
    return;
  }
  for (const code of candidates) {
    const existing = await client.lookup(code);
    if (existing) {
      if (existing.id === node.id) {
        assignDiscount(creator, existing);
        return;
      }
      continue;
    }
    try {
      assignDiscount(creator, await client.rename(node.id, code));
      return;
    } catch (error) {
      if (error instanceof DiscountCodeTakenError) continue;
      assignDiscount(creator, node);
      return;
    }
  }
  assignDiscount(creator, node);
}

export async function ensureCreatorDiscount(
  creator: CreatorRecord,
  client: DiscountClient,
  options?: { force?: boolean },
): Promise<void> {
  if (creator.status !== "approved" || !creator.handle) return;
  const candidates = codeCandidates(creator.handle);
  const stored = creator.discountCode?.toUpperCase();
  if (
    !options?.force &&
    creator.discountId &&
    stored &&
    !creator.discountError &&
    candidates.includes(stored)
  ) {
    return;
  }
  if (!candidates.length) {
    creator.discountError = "No free discount code for this handle";
    return;
  }
  if (creator.discountId) {
    const node = await client.get(creator.discountId);
    if (node && isDesignerDiscount(node)) {
      await renameIfUnused(creator, client, node, candidates);
      return;
    }
  }
  for (const code of candidates) {
    if ((await claimCandidate(creator, client, code, creator.handle)) === "claimed") return;
  }
  creator.discountError = "No free discount code for this handle";
}

/** Never throws. Approval can save even when Shopify does not. */
export async function attachDesignerDiscount(
  creator: CreatorRecord,
  client: DiscountClient,
  options?: { force?: boolean },
): Promise<boolean> {
  if (creator.status !== "approved" || !creator.handle) return false;
  const before = JSON.stringify([
    creator.discountCode ?? null,
    creator.discountError ?? null,
    creator.discountId ?? null,
    creator.discountRedeemCodeId ?? null,
  ]);
  try {
    await ensureCreatorDiscount(creator, client, options);
  } catch (error) {
    creator.discountError =
      error instanceof Error ? error.message : "Could not create the follower code";
  }
  const after = JSON.stringify([
    creator.discountCode ?? null,
    creator.discountError ?? null,
    creator.discountId ?? null,
    creator.discountRedeemCodeId ?? null,
  ]);
  return before !== after;
}
