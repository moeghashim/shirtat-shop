export interface ShopPolicy {
  body: string;
  handle: string;
  title: string;
}

/** Shopify copies of /shipping and /refunds: reachable for checkout, not indexed. */
export const DUPLICATE_POLICY_HANDLES = ["refund-policy", "shipping-policy"] as const;

export function isDuplicatePolicyHandle(handle: string): boolean {
  return (DUPLICATE_POLICY_HANDLES as readonly string[]).includes(handle);
}
