import type { LedgerSale } from "./ledger";
import type { CreatorPayout } from "./types";

/** Current Shopify lines replace the same id. Sales that have aged out of the window stay. */
export function mergeObservedSales(
  persisted: readonly LedgerSale[],
  current: readonly LedgerSale[],
): LedgerSale[] {
  const byId = new Map<string, LedgerSale>();
  for (const sale of persisted) byId.set(sale.id, sale);
  for (const sale of current) byId.set(sale.id, sale);
  return [...byId.values()];
}

/** A payout file wins over a stale copy of the same id on the designer record. */
export function mergePayouts(
  onRecord: readonly CreatorPayout[],
  recorded: readonly CreatorPayout[],
): CreatorPayout[] {
  const byId = new Map<string, CreatorPayout>();
  for (const payout of onRecord) if (payout.id) byId.set(payout.id, payout);
  for (const payout of recorded) if (payout.id) byId.set(payout.id, payout);
  return [...byId.values()];
}

export function saleChanged(previous: LedgerSale, next: LedgerSale): boolean {
  return (
    previous.grossUsd !== next.grossUsd ||
    previous.refundUsd !== next.refundUsd ||
    previous.units !== next.units ||
    previous.refundedUnits !== next.refundedUnits ||
    previous.orderedAt !== next.orderedAt ||
    previous.productId !== next.productId ||
    previous.productTitle !== next.productTitle ||
    previous.orderId !== next.orderId
  );
}
