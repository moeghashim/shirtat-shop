import type { LedgerSale } from "./ledger";
import { mergeObservedSales, saleChanged } from "./ledger-history";
import { listObservedSales, saveObservedSale } from "./store";

/**
 * Orders for the commission ledger.
 * The Shopify response is only the recent window. Sales already stored stay after they age out,
 * and a live line replaces the stored copy of the same id so a refund still counts.
 * A failed Shopify read returns the stored sales and does not wipe them.
 */
export async function salesForLedger(
  creatorId: string,
  windowSales: readonly LedgerSale[] | null,
): Promise<LedgerSale[]> {
  const persisted = await listObservedSales(creatorId);
  if (!windowSales) return persisted;
  const previous = new Map(persisted.map((sale) => [sale.id, sale]));
  await Promise.all(
    windowSales.map(async (sale) => {
      const prior = previous.get(sale.id);
      if (prior && !saleChanged(prior, sale)) return;
      await saveObservedSale(creatorId, sale);
    }),
  );
  return mergeObservedSales(persisted, windowSales);
}
