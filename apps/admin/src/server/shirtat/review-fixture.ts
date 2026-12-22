import type {
  AdminActionResult,
  AdminCreator,
  AdminDesign,
  DesignersView,
  PerformanceRow,
  StoreSaleDay,
  WaitingReviewItem,
} from "../../../../../lib/admin-api/types.ts";
import {
  buildDesignerLedger,
  earningsByDesign,
  matchesRecordedPayout,
  parsePayoutInput,
  recordablePayoutUsd,
  recordedPayoutCopy,
} from "../../../../../lib/creators/ledger.ts";
import { designReviewStatus } from "../../../../../lib/creators/review-status.ts";
import type { CreatorPayout, DesignReviewStatus } from "../../../../../lib/creators/types.ts";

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
    declineReason: partial.declineReason,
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
    reviewStatus: partial.reviewStatus,
    shopifyProductId: partial.shopifyProductId,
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
    descriptionEn: "Calligraphy for a shirt, waiting for a product.",
    id: "ya-kulla",
    productTypeId: "t-shirt",
    productTypeIds: ["t-shirt", "hoodie"],
    status: "submitted",
    title: "يا كل",
    typeLabels: ["T-shirt", "Hoodie"],
  }),
  design({
    createdAt: "2026-11-30T10:12:00.000Z",
    descriptionAr: "ملصق من أعمال أقدم.",
    descriptionEn: "A poster pulled from older work.",
    id: "archive-poster",
    productTypeId: "Poster",
    productTypeIds: ["Poster"],
    status: "submitted",
    title: "From the archive",
    typeLabels: ["Print"],
  }),
  design({
    createdAt: "2026-11-30T09:05:00.000Z",
    descriptionAr: "حقيبة للسوق.",
    descriptionEn: "A tote for the market.",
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
    descriptionAr: "معروض للبيع.",
    descriptionEn: "Already selling.",
    id: "already-live",
    productTypeId: "t-shirt",
    productTypeIds: ["t-shirt"],
    shopifyProductId: "gid://shopify/Product/1",
    status: "published",
    title: "Already on the shop",
    typeLabels: ["T-shirt"],
  }),
];

const samplePayouts: CreatorPayout[] = [
  {
    amountUsd: 25,
    id: "pay-nov",
    method: "paypal",
    paidAt: "2026-11-15",
    recordedAt: "2026-11-15T16:00:00.000Z",
    reference: "November payout",
  },
];

const sampleSales = [
  {
    grossUsd: 200,
    id: "sale-tee",
    orderId: "order-tee",
    orderedAt: "2026-10-01T12:00:00.000Z",
    productId: "gid://shopify/Product/1",
    productTitle: "Already on the shop",
    refundUsd: 0,
    refundedUnits: 0,
    units: 4,
  },
  {
    grossUsd: 40,
    id: "sale-mug",
    orderId: "order-mug",
    orderedAt: "2026-10-20T12:00:00.000Z",
    productId: "gid://shopify/Product/2",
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
    productId: "gid://shopify/Product/3",
    productTitle: "Hoodie",
    refundUsd: 0,
    refundedUnits: 0,
    units: 1,
  },
  {
    grossUsd: 220,
    id: "sale-poster",
    orderId: "order-poster",
    orderedAt: "2026-09-15T12:00:00.000Z",
    productId: "gid://shopify/Product/9",
    productTitle: "Poster",
    refundUsd: 0,
    refundedUnits: 0,
    units: 2,
  },
  {
    grossUsd: 60,
    id: "sale-recent",
    orderId: "order-recent",
    orderedAt: `${new Date().toISOString().slice(0, 10)}T12:00:00.000Z`,
    productId: "gid://shopify/Product/1",
    productTitle: "Already on the shop",
    refundUsd: 0,
    refundedUnits: 0,
    units: 2,
  },
];

function shiftDay(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

function fixtureStoreSales(ledgers: DesignersView["ledgers"]): DesignersView["storeSales"] {
  const today = new Date().toISOString().slice(0, 10);
  const days = new Map<string, StoreSaleDay>();
  const bump = (date: string, units: number, house: boolean) => {
    const row = days.get(date) ?? { date, houseUnits: 0, units: 0 };
    row.units += units;
    if (house) row.houseUnits += units;
    days.set(date, row);
  };
  for (const ledger of ledgers) {
    for (const entry of ledger.entries) {
      if (entry.kind !== "earning" && entry.kind !== "refund") continue;
      bump(entry.at, entry.kind === "refund" ? -entry.units : entry.units, false);
    }
  }
  bump(shiftDay(today, -1), 1, true);
  bump(shiftDay(today, -8), 2, true);
  bump(shiftDay(today, -20), 1, true);
  return {
    days: [...days.values()].sort((left, right) => left.date.localeCompare(right.date)),
    salesUnavailable: false,
  };
}

const PAYOUT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function fadiLedger() {
  return buildDesignerLedger({
    now: new Date(),
    payouts: samplePayouts.map((payout) => ({ ...payout })),
    rate: 0.15,
    sales: sampleSales,
    tier: "standard",
  });
}

function creatorRecord(): AdminCreator {
  return {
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
    payouts: samplePayouts.map((payout) => ({ ...payout })),
    portfolioLinks: [],
    reviewedAt: "2026-06-02T00:00:00.000Z",
    status: "approved",
    submissions: [],
    tierOverride: "auto",
    updatedAt: "2026-11-30T10:40:00.000Z",
  };
}

/** Sample designers page. Not written to Blob and not served when VERCEL_ENV is set. */
export function reviewInboxFixture(): DesignersView {
  const creator = creatorRecord();
  const ledger = fadiLedger();
  const byDesign = earningsByDesign({
    designs: creator.designs,
    rate: ledger.rate,
    sales: sampleSales,
  });
  const waiting = waitingRows(creator);
  const settled = buildDesignerLedger({
    now: new Date(),
    payouts: [],
    rate: 0.15,
    sales: [],
    tier: "standard",
  });
  const hana: AdminCreator = {
    ...creator,
    bio: "Sample designer with nothing left to pay.",
    designs: [],
    discountCode: "HANA15",
    email: "hana@example.com",
    handle: "hana",
    id: "creator-hana",
    initials: "HA",
    locale: "en",
    name: "Hana",
    payouts: [],
  };
  const performance: PerformanceRow = {
    code: "FADI15",
    codeNet: 0,
    codeUses: 0,
    designsLive: designs.filter((item) => item.status === "published").length,
    designsRejected: designs.filter((item) => item.status === "rejected").length,
    designsSubmitted: designs.length,
    earnings: ledger.earnedUsd,
    handle: "fadi",
    id: "creator-fadi",
    lastSignIn: "2026-11-30",
    lastUpload: "2026-11-30",
    name: "Fadi",
    net60: 270,
    netQtd: 270,
    payable: ledger.payableUsd,
    pending: ledger.pendingUsd,
    rate: 0.15,
    refunds: ledger.refundsUsd,
    status: "approved",
    tier: "standard",
    units60: 7,
    unitsQtd: 7,
  };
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
      approved: 2,
      pending: 0,
      queuedEmails: 0,
      total: 2,
      waiting: waiting.length,
    },
    creators: [creator, hana],
    ledgers: [
      {
        ...ledger,
        creatorId: creator.id,
        designs: byDesign.rows.map((row) => ({ ...row, creatorId: creator.id })),
        handle: creator.handle ?? "",
        name: creator.name,
        salesKnown: true,
        untiedCommissionUsd: byDesign.untiedCommissionUsd,
        untiedUnits: byDesign.untiedUnits,
      },
      {
        ...settled,
        creatorId: hana.id,
        designs: [],
        handle: hana.handle ?? "",
        name: hana.name,
        salesKnown: true,
        untiedCommissionUsd: 0,
        untiedUnits: 0,
      },
    ],
    performance: {
      rows: [
        performance,
        {
          ...performance,
          code: "HANA15",
          designsLive: 0,
          designsRejected: 0,
          designsSubmitted: 0,
          earnings: 0,
          handle: "hana",
          id: "creator-hana",
          name: "Hana",
          net60: 0,
          netQtd: 0,
          payable: 0,
          pending: 0,
          refunds: 0,
          units60: 0,
          unitsQtd: 0,
        },
      ],
      salesUnavailable: false,
    },
    storefrontUrl: "https://shirtat.co",
    storeSales: fixtureStoreSales([
      {
        ...ledger,
        creatorId: creator.id,
        designs: byDesign.rows.map((row) => ({ ...row, creatorId: creator.id })),
        handle: creator.handle ?? "",
        name: creator.name,
        salesKnown: true,
        untiedCommissionUsd: byDesign.untiedCommissionUsd,
        untiedUnits: byDesign.untiedUnits,
      },
      {
        ...settled,
        creatorId: hana.id,
        designs: [],
        handle: hana.handle ?? "",
        name: hana.name,
        salesKnown: true,
        untiedCommissionUsd: 0,
        untiedUnits: 0,
      },
    ]),
    waiting,
  };
}

const ON_A_PRODUCT = new Set(["draft", "published"]);

/** Same rule as the storefront inbox, without importing the catalog module. */
function waitingRows(creator: AdminCreator): WaitingReviewItem[] {
  const rows: WaitingReviewItem[] = [];
  for (const design of creator.designs) {
    if (designReviewStatus(design) !== "pending" || design.status !== "submitted") continue;
    if (design.shopifyProductId?.trim()) continue;
    if ((design.applied ?? []).some((item) => item.status && ON_A_PRODUCT.has(item.status))) continue;
    rows.push({
      createdAt: design.createdAt,
      creatorId: creator.id,
      designId: design.id,
      designerHandle: creator.handle,
      designerName: creator.name,
      filePath: design.file.pathname,
      productTypeIds: design.productTypeIds,
      title: design.title,
      typeLabels: design.typeLabels,
    });
  }
  return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.designId.localeCompare(a.designId));
}

/** Local sample only. Approve, decline and record a payment without the storefront. */
export function applyFixtureDesignerAction(op: string, form: FormData): AdminActionResult {
  if (op === "design") {
    const design = designs.find((item) => item.id === String(form.get("designId") ?? ""));
    if (!design) return { code: "notfound", ok: false };
    const action = String(form.get("op") ?? "");
    const now = new Date().toISOString();
    if (action === "approve") {
      design.reviewStatus = "approved" satisfies DesignReviewStatus;
      design.declineReason = undefined;
      design.reviewedAt = now;
      design.updatedAt = now;
      return { code: "approved", ok: true };
    }
    if (action === "decline" || action === "reject") {
      const reason = String(form.get("reason") ?? "")
        .trim()
        .slice(0, 500);
      design.declineReason = reason || undefined;
      design.reviewStatus = "declined";
      design.reviewedAt = now;
      design.status = "rejected";
      design.updatedAt = now;
      return { code: "declined", ok: true };
    }
    return { code: "invalid", ok: false };
  }
  if (op === "payout") {
    if (String(form.get("id") ?? "") !== "creator-fadi") return { code: "notfound", ok: false };
    const requested = String(form.get("payoutId") ?? "");
    const existing = PAYOUT_ID.test(requested) ? samplePayouts.find((payout) => payout.id === requested) : undefined;
    if (existing) {
      const today = new Date().toISOString().slice(0, 10);
      const replay = parsePayoutInput({
        amount: String(form.get("amount") ?? ""),
        method: String(form.get("method") ?? ""),
        paidAt: String(form.get("paidAt") ?? ""),
        reference: String(form.get("reference") ?? ""),
        today,
      });
      return {
        code: replay.ok && matchesRecordedPayout(existing, replay.payout) ? "paid" : "paid-replay",
        detail: existing.id,
        ok: true,
        payout: recordedPayoutCopy(existing),
      };
    }
    const due = recordablePayoutUsd(fadiLedger());
    const parsed = parsePayoutInput({
      amount: String(form.get("amount") ?? ""),
      dueUsd: due,
      method: String(form.get("method") ?? ""),
      paidAt: String(form.get("paidAt") ?? ""),
      reference: String(form.get("reference") ?? ""),
      today: new Date().toISOString().slice(0, 10),
    });
    if (!parsed.ok) {
      return { code: parsed.code, detail: parsed.code === "over" ? due.toFixed(2) : undefined, ok: false };
    }
    const id = PAYOUT_ID.test(requested) ? requested : crypto.randomUUID();
    samplePayouts.push({
      ...parsed.payout,
      id,
      recordedAt: new Date().toISOString(),
    });
    return { code: "paid", detail: id, ok: true };
  }
  return { code: "invalid", ok: false };
}
