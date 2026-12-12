"use client";

import { Loader2, TagIcon } from "lucide-react";

import { T } from "@/components/i18n/t";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { getCartDiscountSummary } from "@/lib/cart";
import { useCart, useCheckout } from "@/lib/cart/client";
import type { Cart } from "@/lib/cart/types";
import { shopConfig } from "@/lib/config";
import { formatLocale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatPrice } from "@/lib/money";
import type { Money } from "@/lib/money/types";

import { DiscountForm } from "./discount-form";
import { CartNoteForm } from "./note-form";

interface CartSummaryProps {
  cart: Cart;
}

export function CartSummary({ cart }: CartSummaryProps) {
  const t = useT();
  return (
    <div className="grid gap-5">
      <div className="grid gap-2.5">
        {shopConfig.cart.orderNote.isEnabled ? <CartNoteForm cart={cart} /> : null}
        <DiscountForm cart={cart} />
        <CartTotal cart={cart} />
      </div>
      <CartCheckout label={t("Go to Checkout")} />
    </div>
  );
}

interface CartTotalProps {
  cart: Cart;
}

export function CartTotal({ cart }: CartTotalProps) {
  const t = useT();
  const locale = useLocale();
  const isCostPending = useCart((state) =>
    Boolean(state.loading || state.pending.cost || state.revalidating),
  );
  const { amount, currencyCode } = cart.cost.totalAmount;
  const { discounts, subtotal } = getCartDiscountSummary(cart);
  const showBreakdown = !isCostPending && Boolean(currencyCode) && discounts.length > 0;
  const money = (value: Money) => formatPrice(value, formatLocale(locale));
  return (
    <div
      aria-busy={isCostPending || undefined}
      aria-label={t("Estimated total")}
      className="grid gap-2"
      role="group"
    >
      {showBreakdown ? (
        <dl className="grid gap-1 border-b border-border pb-2 text-sm">
          {subtotal ? (
            <div className="flex items-baseline justify-between gap-2 text-muted-foreground">
              <dt>
                <T k="Subtotal" />
              </dt>
              <dd className="font-mono tabular-nums tracking-tight">{money(subtotal)}</dd>
            </div>
          ) : null}
          {discounts.map((discount) => (
            <div
              key={`${discount.kind}:${discount.label}`}
              className="flex items-baseline justify-between gap-2 text-muted-foreground"
            >
              <dt className="flex min-w-0 items-center gap-1.5">
                <TagIcon aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="truncate">{discount.label}</span>
              </dt>
              <dd className="shrink-0 font-mono tabular-nums tracking-tight">
                {`-${money(discount.amount)}`}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="grid gap-1">
        <div className="flex items-baseline justify-between text-base text-foreground">
          <span>
            <T k="Estimated total" />
          </span>
          {isCostPending || !currencyCode ? (
            <span className="font-medium text-muted-foreground text-xl">
              <T k="Updating…" />
            </span>
          ) : (
            <Price amount={amount} className="font-medium text-xl" currencyCode={currencyCode} />
          )}
        </div>
        <p className="text-muted-foreground text-xs">
          <T k="Taxes and shipping calculated at checkout." />
        </p>
      </div>
    </div>
  );
}

interface CartCheckoutProps {
  label?: string;
}

export function CartCheckout({ label: labelProp }: CartCheckoutProps) {
  const t = useT();
  const label = labelProp ?? t("Checkout");
  const {
    checkoutError,
    checkoutErrorId,
    handleCheckout,
    isCheckingOut,
    isCheckoutDisabled,
    isUpdatingCart,
  } = useCheckout();
  return (
    <div className="grid gap-2.5">
      <Button
        aria-busy={isCheckingOut || isUpdatingCart || undefined}
        aria-describedby={checkoutError ? checkoutErrorId : undefined}
        className="h-12 w-full justify-center"
        disabled={isCheckoutDisabled}
        onClick={handleCheckout}
        type="button"
      >
        {isCheckingOut || isUpdatingCart ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        {isCheckingOut ? "Redirecting..." : isUpdatingCart ? "Updating cart..." : label}
      </Button>
      {checkoutError ? (
        <p className="text-xs text-destructive" id={checkoutErrorId} role="alert">
          {checkoutError}
        </p>
      ) : null}
    </div>
  );
}
