export interface ShopPolicy {
  body: string;
  handle: string;
  title: string;
}

/** Shopify policy copies that permanently redirect to the first-party legal pages. */
export const POLICY_CANONICAL_PATH: Record<string, string> = {
  "contact-information": "/contact",
  "privacy-policy": "/privacy",
  "refund-policy": "/refunds",
  "shipping-policy": "/shipping",
  "terms-of-sale": "/terms",
  "terms-of-service": "/terms",
};

export const DUPLICATE_POLICY_HANDLES = Object.keys(POLICY_CANONICAL_PATH);

export function isDuplicatePolicyHandle(handle: string): boolean {
  return handle in POLICY_CANONICAL_PATH;
}

export function policyCanonicalPath(handle: string): string | undefined {
  return POLICY_CANONICAL_PATH[handle];
}

export const POLICY_PAGE_META: Record<
  string,
  { ar: { description: string; title: string }; en: { description: string; title: string } }
> = {
  "legal-notice": {
    ar: {
      description:
        "الإشعار القانوني لشيرتات: اسم الشركة وعنوانها في هيوستن، وبيانات التواصل، ومن يشغّل متجر shirtat.co.",
      title: "الإشعار القانوني",
    },
    en: {
      description:
        "Shirtat legal notice: the company name, Houston address, contact details, and who operates shirtat.co.",
      title: "Legal notice",
    },
  },
};
