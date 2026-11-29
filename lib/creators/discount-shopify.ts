import {
  attachDesignerDiscount,
  type DesignerDiscount,
  type DiscountClient,
  DiscountCodeTakenError,
  designerDiscountInput,
} from "./discount-code";
import { adminGraphql, ShopifyWriteError } from "./shopify-admin";
import type { CreatorRecord } from "./types";

const DISCOUNT_FIELDS = `
  __typename
  ... on DiscountCodeBasic {
    asyncUsageCount
    combinesWith { shippingDiscounts }
    codes(first: 10) { nodes { id code } }
    customerGets {
      items { __typename }
      value { __typename ... on DiscountPercentage { percentage } }
    }
  }
`;

interface RawDiscount {
  __typename?: string;
  asyncUsageCount?: number;
  codes?: { nodes: { code: string; id: string }[] };
  combinesWith?: { shippingDiscounts?: boolean };
  customerGets?: {
    items?: { __typename?: string };
    value?: { percentage?: number };
  };
}

interface RawNode {
  codeDiscount?: RawDiscount | null;
  id?: string;
}

function taken(message: string): boolean {
  return /taken|already been taken|already exists|must be unique|not unique/i.test(message);
}

function toDiscount(
  node: RawNode | null | undefined,
  fallbackCode: string,
): DesignerDiscount | null {
  if (!node?.id || !node.codeDiscount) return null;
  const discount = node.codeDiscount;
  const codes = discount.codes?.nodes ?? [];
  const match =
    codes.find((entry) => entry.code.toUpperCase() === fallbackCode.toUpperCase()) ?? codes[0];
  const code = (match?.code || fallbackCode).toUpperCase();
  if (!code) return null;
  return {
    allItems: discount.customerGets?.items?.__typename === "AllDiscountItems",
    basic: discount.__typename === "DiscountCodeBasic",
    code,
    id: node.id,
    percentage: discount.customerGets?.value?.percentage ?? 0,
    redeemCodeId: match?.id ?? "",
    shippingDiscounts: discount.combinesWith?.shippingDiscounts === true,
    usageCount: discount.asyncUsageCount ?? 0,
  };
}

function userError(errors: { message: string }[]): Error {
  const message = errors[0]?.message ?? "Could not create the follower code";
  return taken(message) ? new DiscountCodeTakenError(message) : new ShopifyWriteError(message);
}

export const shopifyDiscountClient: DiscountClient = {
  async create(code, handle) {
    const data = await adminGraphql<{
      discountCodeBasicCreate: {
        codeDiscountNode: RawNode | null;
        userErrors: { message: string }[];
      };
    }>(
      `mutation DesignerDiscountCreate($basicCodeDiscount: DiscountCodeBasicInput!) {
        discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
          codeDiscountNode { id codeDiscount { ${DISCOUNT_FIELDS} } }
          userErrors { field message }
        }
      }`,
      { basicCodeDiscount: designerDiscountInput(code, handle, new Date().toISOString()) },
    );
    const payload = data.discountCodeBasicCreate;
    if (payload.userErrors.length) throw userError(payload.userErrors);
    const discount = toDiscount(payload.codeDiscountNode, code);
    if (!discount) throw new ShopifyWriteError("Shopify did not return the new discount code");
    return discount;
  },
  async get(id) {
    const data = await adminGraphql<{ node: RawNode | null }>(
      `query DesignerDiscountNode($id: ID!) {
        node(id: $id) { ... on DiscountCodeNode { id codeDiscount { ${DISCOUNT_FIELDS} } } }
      }`,
      { id },
    );
    return toDiscount(data.node, "");
  },
  async lookup(code) {
    const data = await adminGraphql<{ codeDiscountNodeByCode: RawNode | null }>(
      `query DesignerDiscountByCode($code: String!) {
        codeDiscountNodeByCode(code: $code) { id codeDiscount { ${DISCOUNT_FIELDS} } }
      }`,
      { code },
    );
    return toDiscount(data.codeDiscountNodeByCode, code);
  },
  async rename(id, code) {
    const data = await adminGraphql<{
      discountCodeBasicUpdate: {
        codeDiscountNode: RawNode | null;
        userErrors: { message: string }[];
      };
    }>(
      `mutation DesignerDiscountRename($id: ID!, $code: String!) {
        discountCodeBasicUpdate(id: $id, basicCodeDiscount: { code: $code }) {
          codeDiscountNode { id codeDiscount { ${DISCOUNT_FIELDS} } }
          userErrors { field message }
        }
      }`,
      { code, id },
    );
    const payload = data.discountCodeBasicUpdate;
    if (payload.userErrors.length) throw userError(payload.userErrors);
    const discount = toDiscount(payload.codeDiscountNode, code);
    if (!discount) throw new ShopifyWriteError("Shopify did not return the renamed discount code");
    return discount;
  },
};

export function shopHandleFromDomain(
  domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN,
): string {
  return (domain ?? "shirtatco.myshopify.com").replace(/\.myshopify\.com$/i, "");
}

export async function attachCreatorDiscount(
  creator: CreatorRecord,
  options?: { force?: boolean },
): Promise<boolean> {
  return attachDesignerDiscount(creator, shopifyDiscountClient, options);
}

export async function readDiscountUsage(ids: readonly string[]): Promise<Map<string, number>> {
  const unique = [...new Set(ids)];
  if (!unique.length) return new Map();
  const data = await adminGraphql<{
    nodes: ({ codeDiscount?: { asyncUsageCount?: number } | null; id?: string } | null)[];
  }>(
    `query DesignerDiscountUsage($ids: [ID!]!) {
      nodes(ids: $ids) {
        id
        ... on DiscountCodeNode {
          codeDiscount { ... on DiscountCodeBasic { asyncUsageCount } }
        }
      }
    }`,
    { ids: unique },
  );
  const usage = new Map<string, number>();
  for (const node of data.nodes) {
    if (node?.id && typeof node.codeDiscount?.asyncUsageCount === "number") {
      usage.set(node.id, node.codeDiscount.asyncUsageCount);
    }
  }
  return usage;
}
