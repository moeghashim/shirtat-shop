/**
 * JSON contract between the storefront's owner API (/api/internal/admin/*) and the admin app.
 * Type-only: the admin app imports it with `import type`, so no storefront code ships there.
 */
import type { GradedCheck, ProjectedTurn, TurnFeedback } from "../chat-review";
import type { DesignEarnings, DesignerLedger } from "../creators/ledger";
import type { CreatorRecord, DesignRecord } from "../creators/types";
import type {
  DesignSuggestion,
  DesignSuggestionApprovalStatus,
  DesignSuggestionCategory,
  DesignSuggestionDesignStatus,
  DesignSuggestionDialect,
  DesignSuggestionStatus,
} from "../design-suggestions";

export interface AdminDesign extends DesignRecord {
  /** Every suggested type, including a legacy submission that stored only productTypeId. */
  productTypeIds: string[];
  /** Category the apply form starts on: the saved one, else the keyword guess. */
  suggestedCategoryId: string;
  /** Words that drove the keyword guess, shown next to the select. */
  suggestedFrom: string[];
  /** English labels joined for older readers of this payload. */
  typeLabel: string | null;
  /** English label for each suggested type, in the saved order. */
  typeLabels: string[];
}

export interface AdminCreator extends Omit<CreatorRecord, "designs" | "detailsToken"> {
  avatarPath: string | null;
  /** Net merchandise on orders that used the follower code, last 60 days. Not part of commission. */
  codeNet60: number;
  codeUses60: number;
  designs: AdminDesign[];
  /** Only the expiry leaves the storefront; the token hash stays private. */
  detailsTokenExpiresAt: string | null;
  discountAdminUrl: string | null;
  /** Lifetime redemptions reported by Shopify. Null when that read failed. */
  discountUsageCount: number | null;
  initials: string;
  latestEmail: { sentAt: string | null; sentFrom: string | null; status: string } | null;
}

export interface PerformanceRow {
  code: string;
  codeNet: number;
  codeUses: number;
  designsLive: number;
  designsRejected: number;
  designsSubmitted: number;
  earnings: number;
  handle: string;
  id: string;
  lastSignIn: string;
  lastUpload: string;
  name: string;
  net60: number;
  netQtd: number;
  payable: number;
  pending: number;
  rate: number;
  refunds: number;
  status: string;
  tier: string;
  units60: number;
  unitsQtd: number;
}

export interface AdminProductType {
  blueprint: string | null;
  colors: string[];
  cost: number | null;
  id: string;
  labelEn: string;
  noteAr: string | null;
  noteEn: string | null;
  pricing: "fixed" | "manual" | "markup";
  retail: string;
}

export interface DesignerLedgerView extends DesignerLedger {
  creatorId: string;
  designs: (DesignEarnings & { creatorId: string })[];
  handle: string;
  name: string;
  /** False when Shopify orders could not be read. Payments are still listed. */
  salesKnown: boolean;
  untiedCommissionUsd: number;
  untiedUnits: number;
}

/** One UTC day of Shopify order lines, after refunded units. */
export interface StoreSaleDay {
  date: string;
  /** House designs and products with no approved designer handle. */
  houseUnits: number;
  units: number;
}

export interface StoreSalesView {
  days: StoreSaleDay[];
  salesUnavailable: boolean;
}

export interface DesignersView {
  catalog: {
    categories: { id: string; labelAr: string; labelEn: string }[];
    productTypes: AdminProductType[];
    supplierName: string;
  };
  counts: {
    approved: number;
    pending: number;
    queuedEmails: number;
    total: number;
    waiting: number;
  };
  creators: AdminCreator[];
  ledgers: DesignerLedgerView[];
  performance: { rows: PerformanceRow[]; salesUnavailable: boolean };
  storefrontUrl: string;
  /** All Shopify order lines in the orders window, including house designs. */
  storeSales?: StoreSalesView;
  /** Submitted designs that are not on a product yet, newest first. */
  waiting: WaitingReviewItem[];
}

export interface WaitingReviewItem {
  createdAt: string;
  creatorId: string;
  designId: string;
  designerHandle: string | null;
  designerName: string;
  filePath: string | null;
  productTypeIds: string[];
  title: string;
  typeLabels: string[];
}

export type DesignerOp =
  | "apply"
  | "code"
  | "create"
  | "delete"
  | "design"
  | "payout"
  | "resend"
  | "update";

/** Outcome codes mirror the old /admin/creators?flag=… messages. */
export interface AdminActionResult {
  code: string;
  detail?: string;
  ok: boolean;
  /** Present when this id was already saved. The copy must use these fields. */
  payout?: {
    amount: string;
    method: string;
    paidAt: string;
    reference: string;
  };
}

export interface ChatSessionSummary {
  direction: "ltr" | "rtl";
  preview: string;
  sessionId: string;
  turns: number;
}

export interface ChatsView {
  captureEnabled: boolean;
  sessions: ChatSessionSummary[];
  storeError: boolean;
}

export interface ChatTurnView {
  feedback: TurnFeedback | null;
  graded: GradedCheck[];
  replaced: boolean;
  turn: ProjectedTurn;
}

export interface ChatDetailView {
  liveUnavailable: boolean;
  sample: boolean;
  sessionId: string;
  storeError: boolean;
  turns: ChatTurnView[];
}

export type DesignSuggestionView = DesignSuggestion;
export type {
  DesignSuggestionApprovalStatus,
  DesignSuggestionCategory,
  DesignSuggestionDesignStatus,
  DesignSuggestionDialect,
  DesignSuggestionStatus,
};

export interface DesignSuggestionsView {
  counts: {
    approved: number;
    declined: number;
    generated: number;
    pending: number;
    phraseOnly: number;
    published: number;
    total: number;
  };
  items: DesignSuggestionView[];
  storeError: boolean;
}
