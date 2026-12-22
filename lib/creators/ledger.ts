import { CREATOR_TERMS } from "./terms";
import type { CreatorPayout, RecordedPayoutMethod } from "./types";

/** One order line attributed to a designer, in USD, before commission. */
export interface LedgerSale {
  grossUsd: number;
  id: string;
  orderId: string;
  /** ISO timestamp of the order. */
  orderedAt: string;
  productTitle: string;
  /** Shopify product id, when the order line names one. Used to tie the sale to a design. */
  productId?: string;
  /** Merchandise refunded. May exceed grossUsd when a refund is larger than the sale. */
  refundUsd: number;
  refundedUnits: number;
  units: number;
}

export type LedgerEntryKind = "earning" | "payment" | "refund";

export interface LedgerEntry {
  /** Signed USD commission, or a negative payment. */
  amountUsd: number;
  /** YYYY-MM-DD. */
  at: string;
  /** Settled balance after this line. Null while the sale is still inside the hold. */
  balanceUsd: number | null;
  held: boolean;
  id: string;
  kind: LedgerEntryKind;
  method?: RecordedPayoutMethod;
  reference?: string;
  title: string;
  units: number;
}

export interface LedgerPeriod {
  earnedUsd: number;
  /** YYYY-MM */
  month: string;
  netCommissionUsd: number;
  paidUsd: number;
  refundedCommissionUsd: number;
}

export interface DesignerLedger {
  /** Mature commission minus recorded payments, after any early payout is taken from the hold. Negative when refunds or overpayment remain. */
  balanceUsd: number;
  currency: "USD";
  /** Net commission, including sales still on hold. */
  earnedUsd: number;
  entries: LedgerEntry[];
  holdDays: number;
  /** Commission whose hold has ended. */
  matureUsd: number;
  minimumPayoutUsd: number;
  paidUsd: number;
  /** Balance once it reaches the minimum. Otherwise 0, and a positive remainder rolls over. */
  payableUsd: number;
  payoutDayOfMonth: number;
  /** Commission still inside the hold, after any early payout that exceeded mature commission. */
  pendingUsd: number;
  periods: LedgerPeriod[];
  rate: number;
  /** Merchandise refunded, before the commission rate. */
  refundsUsd: number;
  /** True when the balance is positive and still under the payout minimum. */
  rollsOver: boolean;
  tier: "standard" | "top";
  /** Unpaid earned commission, including amounts still on hold. Negative when payments or refunds exceed earnings. */
  unpaidUsd: number;
}

export interface DesignEarnings {
  commissionUsd: number;
  designId: string;
  refundCommissionUsd: number;
  refundedUnits: number;
  title: string;
  /** True when this design is not on a Shopify product, so orders cannot be tied to it. */
  unlisted: boolean;
  units: number;
}

export interface DesignEarningsReport {
  rows: DesignEarnings[];
  /** Commission on orders that are not tied to any of the given designs. */
  untiedCommissionUsd: number;
  untiedUnits: number;
}

/** Units, commission and refunds for each design. A product is counted on the first design that owns it. */
export function earningsByDesign(input: {
  designs: readonly {
    applied?: readonly { shopifyProductId?: string | null }[] | null;
    id: string;
    shopifyProductId?: string | null;
    title: string;
  }[];
  rate: number;
  sales: readonly LedgerSale[];
}): DesignEarningsReport {
  const used = new Set<string>();
  const rows = input.designs.map((design) => {
    const productIds = new Set<string>();
    if (design.shopifyProductId?.trim()) productIds.add(design.shopifyProductId.trim());
    for (const applied of design.applied ?? []) {
      if (applied.shopifyProductId?.trim()) productIds.add(applied.shopifyProductId.trim());
    }
    let commissionUsd = 0;
    let refundCommissionUsd = 0;
    let refundedUnits = 0;
    let units = 0;
    for (const sale of input.sales) {
      if (!sale.productId || !productIds.has(sale.productId) || used.has(sale.id)) continue;
      used.add(sale.id);
      units += sale.units;
      refundedUnits += sale.refundedUnits;
      commissionUsd = money(commissionUsd + money(sale.grossUsd * input.rate));
      refundCommissionUsd = money(refundCommissionUsd + money(sale.refundUsd * input.rate));
    }
    return {
      commissionUsd: money(commissionUsd - refundCommissionUsd),
      designId: design.id,
      refundCommissionUsd,
      refundedUnits,
      title: design.title,
      unlisted: productIds.size === 0,
      units,
    };
  });
  let untiedCommissionUsd = 0;
  let untiedRefundUsd = 0;
  let untiedUnits = 0;
  for (const sale of input.sales) {
    if (used.has(sale.id)) continue;
    untiedUnits += sale.units;
    untiedCommissionUsd = money(untiedCommissionUsd + money(sale.grossUsd * input.rate));
    untiedRefundUsd = money(untiedRefundUsd + money(sale.refundUsd * input.rate));
  }
  return { rows, untiedCommissionUsd: money(untiedCommissionUsd - untiedRefundUsd), untiedUnits };
}

export interface PayoutDraft {
  amountUsd: number;
  method: RecordedPayoutMethod;
  paidAt: string;
  reference: string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const RECORDED_PAYOUT_METHODS = ["bank", "other", "paypal", "wise"] as const;

export function isRecordedPayoutMethod(value: string): value is RecordedPayoutMethod {
  return (RECORDED_PAYOUT_METHODS as readonly string[]).includes(value);
}

export function money(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 100) / 100;
}

function dayOf(iso: string): string {
  return iso.slice(0, 10);
}

function holdOpen(orderedAt: string, nowMs: number, holdDays: number): boolean {
  const ordered = Date.parse(orderedAt);
  if (!Number.isFinite(ordered)) return true;
  return ordered > nowMs - holdDays * 86_400_000;
}

/** Same ledger, clocked when the server builds the page. */
export function ledgerAsOfNow(
  input: Omit<Parameters<typeof buildDesignerLedger>[0], "now">,
): DesignerLedger {
  return buildDesignerLedger({ ...input, now: new Date() });
}

/**
 * Payments apply to mature commission first. Any remainder is an early payout against the hold.
 * Refund deficits stay on the mature balance and are not absorbed by pending commission.
 * Overpayment beyond mature plus pending stays negative and carries forward.
 */
export function settlePaidCommission(input: {
  matureUsd: number;
  paidUsd: number;
  pendingUsd: number;
}): { balanceUsd: number; pendingUsd: number } {
  const matureUsd = money(input.matureUsd);
  const paidUsd = money(input.paidUsd);
  const pendingUsd = money(input.pendingUsd);
  const maturePositive = Math.max(matureUsd, 0);
  if (paidUsd <= maturePositive) {
    return { balanceUsd: money(matureUsd - paidUsd), pendingUsd };
  }
  const early = money(paidUsd - maturePositive);
  const absorbed = pendingUsd > 0 ? money(Math.min(pendingUsd, early)) : 0;
  return {
    balanceUsd: money(Math.min(matureUsd, 0) - money(early - absorbed)),
    pendingUsd: money(pendingUsd - absorbed),
  };
}

/** Amount the owner may still record. Zero when nothing unpaid remains. */
export function recordablePayoutUsd(
  ledger: Pick<DesignerLedger, "earnedUsd" | "paidUsd" | "unpaidUsd">,
): number {
  return Math.max(0, money(ledger.unpaidUsd));
}

/**
 * Commission ledger for one designer.
 * Sales inside the hold stay pending. Payments apply to mature commission first.
 * An early payout that exceeds mature commission reduces the hold.
 * The balance is payable only at or above the minimum; a smaller positive balance rolls over.
 * A negative balance (refunds larger than sales, or payments larger than all unpaid commission)
 * stays negative and carries forward. Nothing here floors a refund or overpayment deficit at zero.
 */
export function buildDesignerLedger(input: {
  now: Date;
  payouts: readonly CreatorPayout[];
  rate: number;
  sales: readonly LedgerSale[];
  terms?: Pick<typeof CREATOR_TERMS, "holdDays" | "minimumPayoutUsd" | "payoutDayOfMonth">;
  tier: "standard" | "top";
}): DesignerLedger {
  const terms = input.terms ?? CREATOR_TERMS;
  const rate = input.rate;
  const nowMs = input.now.getTime();
  const raw: LedgerEntry[] = [];
  let earnedUsd = 0;
  let refundsUsd = 0;
  let pendingUsd = 0;
  let matureUsd = 0;

  for (const sale of input.sales) {
    const held = holdOpen(sale.orderedAt, nowMs, terms.holdDays);
    const at = dayOf(sale.orderedAt);
    const grossCommission = money(sale.grossUsd * rate);
    const refundCommission = money(sale.refundUsd * rate);
    const net = money(grossCommission - refundCommission);
    earnedUsd = money(earnedUsd + net);
    refundsUsd = money(refundsUsd + sale.refundUsd);
    if (held) pendingUsd = money(pendingUsd + net);
    else matureUsd = money(matureUsd + net);
    if (sale.grossUsd !== 0 || sale.units !== 0) {
      raw.push({
        amountUsd: grossCommission,
        at,
        balanceUsd: null,
        held,
        id: `${sale.id}:earn`,
        kind: "earning",
        title: sale.productTitle,
        units: sale.units,
      });
    }
    if (sale.refundUsd !== 0 || sale.refundedUnits !== 0) {
      raw.push({
        amountUsd: money(-refundCommission),
        at,
        balanceUsd: null,
        held,
        id: `${sale.id}:refund`,
        kind: "refund",
        title: sale.productTitle,
        units: sale.refundedUnits,
      });
    }
  }

  let paidUsd = 0;
  for (const payout of input.payouts) {
    const amount = money(payout.amountUsd);
    if (amount <= 0) continue;
    paidUsd = money(paidUsd + amount);
    raw.push({
      amountUsd: money(-amount),
      at: dayOf(payout.paidAt),
      balanceUsd: null,
      held: false,
      id: payout.id,
      kind: "payment",
      method: payout.method,
      reference: payout.reference,
      title: "",
      units: 0,
    });
  }

  const rank: Record<LedgerEntryKind, number> = { earning: 0, payment: 2, refund: 1 };
  raw.sort(
    (a, b) => a.at.localeCompare(b.at) || rank[a.kind] - rank[b.kind] || a.id.localeCompare(b.id),
  );

  const pendingHeldUsd = pendingUsd;
  let matureRunning = 0;
  let paidRunning = 0;
  const entries = raw.map((entry) => {
    if (entry.held) return entry;
    if (entry.kind === "payment") paidRunning = money(paidRunning + -entry.amountUsd);
    else matureRunning = money(matureRunning + entry.amountUsd);
    const shown = settlePaidCommission({
      matureUsd: matureRunning,
      paidUsd: paidRunning,
      pendingUsd: pendingHeldUsd,
    });
    return { ...entry, balanceUsd: shown.balanceUsd };
  });

  const settled = settlePaidCommission({ matureUsd, paidUsd, pendingUsd: pendingHeldUsd });
  const balanceUsd = settled.balanceUsd;
  pendingUsd = settled.pendingUsd;
  const unpaidUsd = money(earnedUsd - paidUsd);
  const rollsOver = balanceUsd > 0 && balanceUsd < terms.minimumPayoutUsd;
  const payableUsd = balanceUsd >= terms.minimumPayoutUsd ? balanceUsd : 0;
  const byMonth = new Map<string, LedgerPeriod>();
  for (const entry of entries) {
    const month = entry.at.slice(0, 7);
    const period = byMonth.get(month) ?? {
      earnedUsd: 0,
      month,
      netCommissionUsd: 0,
      paidUsd: 0,
      refundedCommissionUsd: 0,
    };
    if (entry.kind === "earning") period.earnedUsd = money(period.earnedUsd + entry.amountUsd);
    if (entry.kind === "refund")
      period.refundedCommissionUsd = money(period.refundedCommissionUsd + -entry.amountUsd);
    if (entry.kind === "payment") period.paidUsd = money(period.paidUsd + -entry.amountUsd);
    period.netCommissionUsd = money(period.earnedUsd - period.refundedCommissionUsd);
    byMonth.set(month, period);
  }

  return {
    balanceUsd,
    currency: "USD",
    earnedUsd,
    entries,
    holdDays: terms.holdDays,
    matureUsd,
    minimumPayoutUsd: terms.minimumPayoutUsd,
    paidUsd,
    payableUsd,
    payoutDayOfMonth: terms.payoutDayOfMonth,
    pendingUsd,
    periods: [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month)),
    rate,
    refundsUsd,
    rollsOver,
    tier: input.tier,
    unpaidUsd,
  };
}

/** Owner form for a payout. Dates are UTC calendar days. Future dates are refused. */
export function parsePayoutInput(input: {
  amount: string;
  /** When set, an amount above this balance is refused. */
  dueUsd?: number;
  method: string;
  paidAt: string;
  reference: string;
  today: string;
}): { ok: true; payout: PayoutDraft } | { code: "amount" | "date" | "method" | "over"; ok: false } {
  if (!isRecordedPayoutMethod(input.method)) return { code: "method", ok: false };
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1_000_000)
    return { code: "amount", ok: false };
  const amountUsd = money(amount);
  if (input.dueUsd !== undefined && amountUsd > money(input.dueUsd))
    return { code: "over", ok: false };
  if (!DAY.test(input.paidAt) || !DAY.test(input.today) || input.paidAt > input.today)
    return { code: "date", ok: false };
  return {
    ok: true,
    payout: {
      amountUsd,
      method: input.method,
      paidAt: input.paidAt,
      reference: input.reference.trim().slice(0, 500),
    },
  };
}

/** Fields copied to Neon. A repeat of the same id uses these, not a later edit of the form. */
export function recordedPayoutCopy(
  payout: Pick<CreatorPayout, "amountUsd" | "method" | "paidAt" | "reference">,
): {
  amount: string;
  method: RecordedPayoutMethod;
  paidAt: string;
  reference: string;
} {
  return {
    amount: money(payout.amountUsd).toFixed(2),
    method: payout.method,
    paidAt: payout.paidAt.slice(0, 10),
    reference: payout.reference ?? "",
  };
}

export function matchesRecordedPayout(
  saved: Pick<CreatorPayout, "amountUsd" | "method" | "paidAt" | "reference">,
  next: PayoutDraft,
): boolean {
  const copy = recordedPayoutCopy(saved);
  return (
    copy.amount === next.amountUsd.toFixed(2) &&
    copy.method === next.method &&
    copy.paidAt === next.paidAt &&
    copy.reference === next.reference
  );
}
