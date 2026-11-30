import type { AdminCreator, AdminDesign, DesignersView, PerformanceRow } from "../../../../../lib/admin-api/types.ts";

function thumb(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" fill="#f3efe6"/><text x="64" y="78" text-anchor="middle" font-size="40" font-family="serif" fill="#1c1917">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function design(
  partial: Pick<
    AdminDesign,
    "createdAt" | "id" | "productTypeId" | "productTypeIds" | "status" | "title" | "typeLabels"
  > &
    Partial<AdminDesign>,
): AdminDesign {
  return {
    applied: partial.applied,
    categoryId: partial.categoryId ?? "poetry",
    colors: partial.colors ?? ["Black"],
    createdAt: partial.createdAt,
    descriptionAr: partial.descriptionAr ?? "",
    descriptionEn: partial.descriptionEn ?? "",
    file: partial.file ?? {
      contentType: "image/svg+xml",
      name: `${partial.id}.svg`,
      pathname: thumb(partial.title.slice(0, 1)),
      size: 128,
    },
    id: partial.id,
    productTypeId: partial.productTypeId,
    productTypeIds: partial.productTypeIds,
    status: partial.status,
    suggestedCategoryId: partial.suggestedCategoryId ?? "poetry",
    suggestedFrom: partial.suggestedFrom ?? [],
    tags: partial.tags ?? [],
    title: partial.title,
    typeLabel: partial.typeLabel ?? (partial.typeLabels.length ? partial.typeLabels.join(", ") : null),
    typeLabels: partial.typeLabels,
    updatedAt: partial.updatedAt ?? partial.createdAt,
  };
}

const designs: AdminDesign[] = [
  design({
    createdAt: "2026-11-30T10:40:00.000Z",
    descriptionAr: "تصميم جديد بانتظار التطبيق.",
    id: "ya-kulla",
    productTypeId: "t-shirt",
    productTypeIds: ["t-shirt", "hoodie"],
    status: "submitted",
    title: "يا كل",
    typeLabels: ["T-shirt", "Hoodie"],
  }),
  design({
    createdAt: "2026-11-30T10:12:00.000Z",
    id: "archive-poster",
    productTypeId: "Poster",
    productTypeIds: ["Poster"],
    status: "submitted",
    title: "From the archive",
    typeLabels: ["Print"],
  }),
  design({
    createdAt: "2026-11-30T09:05:00.000Z",
    id: "tote-hint",
    productTypeId: "mug",
    productTypeIds: ["tote-bag"],
    status: "submitted",
    title: "Market tote",
    typeLabels: ["Tote bag"],
  }),
  design({
    applied: [{ colors: ["Black"], price: "29.99", status: "published", typeId: "t-shirt" }],
    createdAt: "2026-11-01T08:00:00.000Z",
    id: "already-live",
    productTypeId: "t-shirt",
    productTypeIds: ["t-shirt"],
    shopifyProductId: "gid://shopify/Product/1",
    status: "published",
    title: "Already on the shop",
    typeLabels: ["T-shirt"],
  }),
];

const waiting = designs
  .filter((item) => item.status === "submitted" && !item.shopifyProductId)
  .map((item) => ({
    createdAt: item.createdAt,
    creatorId: "creator-fadi",
    designId: item.id,
    designerHandle: "fadi",
    designerName: "Fadi",
    filePath: item.file.pathname,
    productTypeIds: item.productTypeIds,
    title: item.title,
    typeLabels: item.typeLabels,
  }));

const creator: AdminCreator = {
  agreedToTermsAt: "2026-06-01T00:00:00.000Z",
  avatarPath: null,
  bio: "Sample designer for the review inbox.",
  codeNet60: 0,
  codeUses60: 0,
  country: "PS",
  createdAt: "2026-06-01T00:00:00.000Z",
  designs,
  detailsTokenExpiresAt: null,
  discountAdminUrl: null,
  discountCode: "FADI15",
  discountUsageCount: 0,
  email: "fadi@example.com",
  handle: "fadi",
  hiddenFromDirectory: true,
  id: "creator-fadi",
  initials: "FA",
  latestEmail: null,
  locale: "ar",
  name: "Fadi",
  payoutMethod: "paypal",
  portfolioLinks: [],
  reviewedAt: "2026-06-02T00:00:00.000Z",
  status: "approved",
  submissions: [],
  tierOverride: "auto",
  updatedAt: "2026-11-30T10:40:00.000Z",
};

const performance: PerformanceRow = {
  code: "FADI15",
  codeNet: 0,
  codeUses: 0,
  designsLive: 1,
  designsRejected: 0,
  designsSubmitted: designs.length,
  earnings: 0,
  handle: "fadi",
  id: "creator-fadi",
  lastSignIn: "2026-11-30",
  lastUpload: "2026-11-30",
  name: "Fadi",
  net60: 0,
  netQtd: 0,
  payable: 0,
  pending: 0,
  rate: 0.15,
  refunds: 0,
  status: "approved",
  tier: "standard",
  units60: 0,
  unitsQtd: 0,
};

/** Sample designers page. Not written to Blob and not served when VERCEL_ENV is set. */
export function reviewInboxFixture(): DesignersView {
  return {
    catalog: {
      categories: [{ id: "poetry", labelAr: "شعر", labelEn: "Poetry" }],
      productTypes: [
        {
          blueprint: null,
          colors: ["Black", "White"],
          cost: 8,
          id: "t-shirt",
          labelEn: "T-shirt",
          noteAr: null,
          noteEn: null,
          pricing: "markup",
          retail: "29.99",
        },
        {
          blueprint: null,
          colors: ["Black", "Navy"],
          cost: 18,
          id: "hoodie",
          labelEn: "Hoodie",
          noteAr: null,
          noteEn: null,
          pricing: "markup",
          retail: "64.99",
        },
      ],
      supplierName: "Printify",
    },
    counts: {
      approved: 1,
      pending: 0,
      queuedEmails: 0,
      total: 1,
      waiting: waiting.length,
    },
    creators: [creator],
    performance: { rows: [performance], salesUnavailable: true },
    storefrontUrl: "https://shirtat.co",
    waiting,
  };
}
