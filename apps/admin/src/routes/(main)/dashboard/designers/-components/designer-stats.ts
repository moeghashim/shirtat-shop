import type { DesignersView } from "../../../../../../../../lib/admin-api/types.ts";
import { designReviewStatus } from "../../../../../../../../lib/creators/review-status.ts";
import type { AppliedProduct, DesignRecord } from "../../../../../../../../lib/creators/types.ts";

/** Filters the design-review list can open from a stat card. Waiting stays the default list. */
export const DESIGN_FILTERS = ["approved", "declined", "live", "recent"] as const;

export type DesignFilter = (typeof DESIGN_FILTERS)[number];

const DAY_MS = 86_400_000;

export function dayStamp(iso: string): string {
  return iso.slice(0, 10);
}

export function shiftDay(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

export function isLiveDesign(design: {
  applied?: readonly Pick<AppliedProduct, "status">[] | null;
  shopifyProductId?: string | null;
  status: DesignRecord["status"];
}): boolean {
  if (design.status === "published" || design.shopifyProductId) return true;
  return (design.applied ?? []).some((row) => row.status === "published");
}

export function designInFilter(design: DesignRecord, filter: DesignFilter, asOf: string): boolean {
  if (filter === "approved") return designReviewStatus(design) === "approved";
  if (filter === "declined") return designReviewStatus(design) === "declined";
  if (filter === "live") return isLiveDesign(design);
  const today = dayStamp(asOf);
  const start = shiftDay(today, -7);
  const created = dayStamp(design.createdAt);
  return created >= start && created <= today;
}

export type DesignerGlance = {
  active: number;
  approved: number;
  balanceUsd: number | null;
  declined: number;
  designersPaid: number;
  emailsQueued: number;
  live: number;
  newDesigns: number;
  onHoldUsd: number | null;
  paidUsd: number;
  payableUsd: number | null;
  payoutCount: number;
  pendingApplications: number;
  royalties30Usd: number | null;
  royaltiesRecordedUsd: number | null;
  total: number;
  units30: number | null;
  unitsRecorded: number | null;
  waiting: number;
};

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Counts and money from the designers payload already loaded for this page. */
export function designerGlance(view: DesignersView, asOf: string): DesignerGlance {
  const today = dayStamp(asOf);
  const recentStart = shiftDay(today, -7);
  const salesStart = shiftDay(today, -30);
  let approved = 0;
  let declined = 0;
  let live = 0;
  let newDesigns = 0;
  let designersPaid = 0;
  let paidUsd = 0;
  let payoutCount = 0;
  for (const creator of view.creators) {
    const payouts = creator.payouts ?? [];
    payoutCount += payouts.length;
    if (payouts.length > 0) designersPaid += 1;
    for (const payout of payouts) paidUsd = roundMoney(paidUsd + payout.amountUsd);
    for (const design of creator.designs) {
      const review = designReviewStatus(design);
      if (review === "approved") approved += 1;
      if (review === "declined") declined += 1;
      if (isLiveDesign(design)) live += 1;
      const created = dayStamp(design.createdAt);
      if (created >= recentStart && created <= today) newDesigns += 1;
    }
  }

  const salesKnown = !view.performance.salesUnavailable;
  let unitsRecorded = 0;
  let units30 = 0;
  let royaltiesRecordedUsd = 0;
  let royalties30Usd = 0;
  let onHoldUsd = 0;
  let balanceUsd = 0;
  let payableUsd = 0;
  if (salesKnown) {
    for (const ledger of view.ledgers) {
      onHoldUsd = roundMoney(onHoldUsd + ledger.pendingUsd);
      balanceUsd = roundMoney(balanceUsd + ledger.balanceUsd);
      payableUsd = roundMoney(payableUsd + ledger.payableUsd);
      for (const entry of ledger.entries) {
        if (entry.kind !== "earning" && entry.kind !== "refund") continue;
        const units = entry.kind === "refund" ? -entry.units : entry.units;
        unitsRecorded += units;
        royaltiesRecordedUsd = roundMoney(royaltiesRecordedUsd + entry.amountUsd);
        if (entry.at >= salesStart && entry.at <= today) {
          units30 += units;
          royalties30Usd = roundMoney(royalties30Usd + entry.amountUsd);
        }
      }
    }
  }

  return {
    active: view.counts.approved,
    approved,
    balanceUsd: salesKnown ? balanceUsd : null,
    declined,
    designersPaid,
    emailsQueued: view.counts.queuedEmails,
    live,
    newDesigns,
    onHoldUsd: salesKnown ? onHoldUsd : null,
    paidUsd,
    payableUsd: salesKnown ? payableUsd : null,
    payoutCount,
    pendingApplications: view.counts.pending,
    royalties30Usd: salesKnown ? royalties30Usd : null,
    royaltiesRecordedUsd: salesKnown ? royaltiesRecordedUsd : null,
    total: view.counts.total,
    units30: salesKnown ? units30 : null,
    unitsRecorded: salesKnown ? unitsRecorded : null,
    waiting: view.counts.waiting,
  };
}
