"use client";

import { BuyButtons } from "@/components/product-detail/buy-buttons";
import type { ProductFormVariant } from "@/lib/product/types";

import { MexicanFloralNameField, useMexicanFloralName } from "./mexican-floral-name-field";

interface MexicanFloralBuyBoxProps {
  availableForSale?: boolean;
  fallbackVariant: ProductFormVariant | undefined;
  quantityPicker?: boolean;
}

/** Size/color stay on the product form; this box adds the locked-style name and cart attributes. */
export function MexicanFloralBuyBox({
  availableForSale = true,
  fallbackVariant,
  quantityPicker = true,
}: MexicanFloralBuyBoxProps) {
  const { attributes, canAdd, field, hint } = useMexicanFloralName();
  return (
    <div className="grid gap-6">
      <MexicanFloralNameField {...field} />
      <BuyButtons
        attributes={attributes}
        availableForSale={availableForSale}
        buyWithShop={false}
        canAdd={canAdd}
        canAddHint={hint}
        fallbackVariant={fallbackVariant}
        quantityPicker={quantityPicker}
      />
    </div>
  );
}
