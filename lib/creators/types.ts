export type CreatorStatus = "pending" | "approved" | "rejected";
/** Owner decision on a submitted design. Missing on older records; derive it with designReviewStatus. */
export type DesignReviewStatus = "pending" | "approved" | "declined";
export type PayoutMethod = "paypal" | "wise";
/** How an owner-recorded payment was sent. A designer's own preference stays PayPal or Wise. */
export type RecordedPayoutMethod = "bank" | "other" | "paypal" | "wise";
export type TierOverride = "auto" | "standard" | "top";

/** One payout the owner recorded after paying a designer. Amounts are USD. */
export interface CreatorPayout {
  amountUsd: number;
  id: string;
  method: RecordedPayoutMethod;
  /** Calendar date the payment was sent, YYYY-MM-DD. */
  paidAt: string;
  recordedAt: string;
  reference: string;
}

export interface FormState {
  error?: string;
  ok?: string;
}

export interface UserRecord {
  createdAt: string;
  email: string;
  id: string;
  name: string;
  /** Set when the password changes. Older session cookies fail closed against this stamp. */
  passwordChangedAt?: string;
  passwordHash: string;
}

export interface DesignSubmission {
  createdAt: string;
  files: { contentType: string; name: string; pathname: string; size: number }[];
  links: string[];
  note: string;
}

export interface StoredFile {
  contentType: string;
  name: string;
  pathname: string;
  size: number;
}

export type DesignStatus = "submitted" | "draft" | "published" | "rejected";

export interface AppliedProduct {
  colors: string[];
  error?: string;
  /** Set when a colour has no variant image or the design close-up is missing. */
  imageWarning?: string;
  price: string;
  printifyProductId?: string;
  shopifyProductHandle?: string;
  shopifyProductId?: string;
  status: "draft" | "published" | "rejected" | "failed";
  typeId: string;
}

export interface DesignRecord {
  /** Products the admin applied this design to (workflow B). */
  applied?: AppliedProduct[];
  categoryId?: string;
  /** Designer suggestions only; the admin decides the products. */
  colors: string[];
  createdAt: string;
  /** Optional note stored when the owner declines. Shown to the designer. */
  declineReason?: string;
  descriptionAr: string;
  descriptionEn: string;
  error?: string;
  file: StoredFile;
  id: string;
  /** First suggested type, so older readers still see one id. */
  productTypeId: string;
  /** Every suggested type. Missing on submissions that stored only productTypeId. */
  productTypeIds?: string[];
  /** Owner decision. Missing on older records until the owner approves or declines. */
  reviewStatus?: DesignReviewStatus;
  reviewedAt?: string;
  shopifyProductHandle?: string;
  shopifyProductId?: string;
  status: DesignStatus;
  tags: string[];
  title: string;
  updatedAt: string;
}

export interface CreatorDetails {
  address: string;
  avatar?: StoredFile;
  bio: string;
  country: string;
  displayName: string;
  legalName: string;
  payoutEmail: string;
  payoutMethod: PayoutMethod;
  socialHandles: string;
  submittedAt: string;
  taxId: string;
  wiseDetails: string;
}

export interface CreatorRecord {
  /** Required logo or profile picture shown on /designers. */
  avatar?: StoredFile & { kind: "logo" | "photo" };
  /** Hidden from the public /designers directory (e.g. test accounts). */
  hiddenFromDirectory?: boolean;
  designs?: DesignRecord[];
  details?: CreatorDetails;
  detailsEmail?: {
    error?: string;
    sentAt?: string;
    status: "sent" | "failed" | "not_configured" | "queued";
  };
  detailsLink?: string;
  lastSignInAt?: string;
  detailsToken?: { expiresAt: string; hash: string };
  /** Shopify basic discount shared with followers. Missing until approval creates or links it. */
  discountCode?: string;
  discountError?: string;
  /** gid://shopify/DiscountCodeNode/... */
  discountId?: string;
  /** gid://shopify/DiscountRedeemCode/... */
  discountRedeemCodeId?: string;
  agreedToTermsAt: string;
  bio: string;
  country: string;
  createdAt: string;
  email: string;
  handle: string | null;
  id: string;
  locale: "en" | "ar";
  name: string;
  payoutMethod: PayoutMethod;
  /** Payments the owner recorded. Missing until the first payout. */
  payouts?: CreatorPayout[];
  portfolioLinks: string[];
  reviewedAt: string | null;
  status: CreatorStatus;
  submissions: DesignSubmission[];
  tierOverride: TierOverride;
  updatedAt: string;
}
