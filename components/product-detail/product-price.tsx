import { cn } from "cn";
import type { ComponentProps } from "react";

import { DiscountBadge } from "@/components/product/discount-badge";
import { Price, UnitPrice } from "@/components/product/price";
import type { UnitPrice as UnitPriceValue } from "@/lib/money/types";
import { getDiscountPercent, isMarkedDown } from "@/lib/product";

interface ProductPriceProps extends ComponentProps<"div"> {
  amount: string;
  compareAtAmount?: string;
  currencyCode: string;
  unitPrice?: UnitPriceValue;
}

export function ProductPrice({
  amount,
  className,
  compareAtAmount,
  currencyCode,
  unitPrice,
  ...props
}: ProductPriceProps) {
  const markedDown = isMarkedDown(amount, compareAtAmount);
  const discountPercent = getDiscountPercent(amount, compareAtAmount);
  const priceRow = (
    <>
      <Price
        amount={amount}
        currencyCode={currencyCode}
        className="font-sans text-2xl font-semibold tracking-normal"
      />
      {markedDown && (
        <Price
          amount={compareAtAmount}
          currencyCode={currencyCode}
          className="text-xl line-through text-foreground/35"
        />
      )}
      {discountPercent !== null ? <DiscountBadge percent={discountPercent} /> : null}
    </>
  );
  if (!unitPrice) {
    return (
      <div className={cn("flex items-center gap-2.5 flex-wrap", className)} {...props}>
        {priceRow}
      </div>
    );
  }
  return (
    <div className={cn("grid gap-0.5", className)} {...props}>
      <div className="flex flex-wrap items-center gap-2.5">{priceRow}</div>
      <UnitPrice className="text-sm" unitPrice={unitPrice} />
    </div>
  );
}
