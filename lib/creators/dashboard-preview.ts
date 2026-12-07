import type { CreatorEarnings } from "./earnings";
import type { LedgerSale } from "./ledger";
import type { CreatorRecord, DesignRecord } from "./types";

/** Local designer dashboard only. Production and Vercel never use it. */
export function creatorPreviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.VERCEL;
}

function design(
  partial: Pick<DesignRecord, "id" | "status" | "title"> & Partial<DesignRecord>,
): DesignRecord {
  const now = "2026-11-01T00:00:00.000Z";
  return {
    colors: [],
    createdAt: now,
    descriptionAr: "",
    descriptionEn: "",
    file: {
      contentType: "image/png",
      name: "design.png",
      pathname: "uploads/preview/design.png",
      size: 12,
    },
    productTypeId: "t-shirt",
    productTypeIds: ["t-shirt"],
    tags: [],
    updatedAt: now,
    ...partial,
  };
}

const sales: LedgerSale[] = [
  {
    grossUsd: 200,
    id: "sale-tee",
    orderId: "order-tee",
    orderedAt: "2026-10-01T12:00:00.000Z",
    productTitle: "يا كل",
    refundUsd: 0,
    refundedUnits: 0,
    units: 4,
  },
  {
    grossUsd: 40,
    id: "sale-mug",
    orderId: "order-mug",
    orderedAt: "2026-10-20T12:00:00.000Z",
    productTitle: "Mug",
    refundUsd: 50,
    refundedUnits: 2,
    units: 2,
  },
  {
    grossUsd: 80,
    id: "sale-hoodie",
    orderId: "order-hoodie",
    orderedAt: "2026-11-20T12:00:00.000Z",
    productTitle: "Hoodie",
    refundUsd: 0,
    refundedUnits: 0,
    units: 1,
  },
];

export function previewCreator(): CreatorRecord {
  return {
    agreedToTermsAt: "2026-06-01T00:00:00.000Z",
    bio: "",
    country: "PS",
    createdAt: "2026-06-01T00:00:00.000Z",
    designs: [
      design({
        id: "pending-design",
        reviewStatus: "pending",
        status: "submitted",
        title: "يا كل",
      }),
      design({
        id: "approved-design",
        reviewStatus: "approved",
        status: "published",
        title: "Night poem",
      }),
      design({
        declineReason: "The file is too small to print.",
        id: "declined-design",
        reviewStatus: "declined",
        status: "rejected",
        title: "Sketch",
      }),
    ],
    email: "fadi@example.com",
    handle: "fadi",
    id: "creator-fadi",
    locale: "ar",
    name: "Fadi",
    payoutMethod: "paypal",
    payouts: [
      {
        amountUsd: 25,
        id: "pay-nov",
        method: "paypal",
        paidAt: "2026-11-15",
        recordedAt: "2026-11-15T16:00:00.000Z",
        reference: "November payout",
      },
    ],
    portfolioLinks: [],
    reviewedAt: "2026-06-02T00:00:00.000Z",
    status: "approved",
    submissions: [],
    tierOverride: "auto",
    updatedAt: "2026-11-30T00:00:00.000Z",
    discountCode: "FADI15",
  };
}

export function previewEarnings(): CreatorEarnings {
  return {
    codeNetSales: 0,
    codeUses: 3,
    converted: true,
    currency: "USD",
    earnings: 40.5,
    grossSales: 320,
    netSales: 270,
    payable: 0,
    pending: 12,
    products: [
      {
        handle: "ya-kulla",
        netSales: 200,
        productId: "gid://shopify/Product/1",
        title: "يا كل",
        units: 4,
      },
      {
        handle: "mug",
        netSales: -10,
        productId: "gid://shopify/Product/2",
        title: "Mug",
        units: 0,
      },
      {
        handle: "hoodie",
        netSales: 80,
        productId: "gid://shopify/Product/3",
        title: "Hoodie",
        units: 1,
      },
    ],
    quarterNet: 270,
    quarterUnits: 7,
    rate: 0.15,
    refundedUnits: 2,
    refunds: 50,
    sales,
    tier: "standard",
    units: 7,
    windowDays: 60,
  };
}

export function previewRequested(value: string | undefined): boolean {
  return creatorPreviewEnabled() && value === "ledger";
}
