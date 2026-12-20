"use client";

import { getShopPayButtonUrl } from "@shopify/hydrogen";
import { cn } from "cn";
import { CheckIcon, Loader2, MinusIcon, PlusIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useCartDrawer } from "@/components/cart/context";
import { T } from "@/components/i18n/t";
import { Button } from "@/components/ui/button";
import { cartSnapshotVersion, readCartSnapshot, watchGa4Add } from "@/lib/analytics/ga4-cart";
import { variantQuantity } from "@/lib/analytics/ga4-events";
import { checkoutUrlForLocale } from "@/lib/cart";
import { formatLocale } from "@/lib/i18n";
import { useLocale, useT } from "@/lib/i18n/client";
import { formatPrice } from "@/lib/money";
import type { Money } from "@/lib/money/types";
import {
  clampQuantityToRule,
  getActiveVolumeTierIndex,
  getProductPurchaseOptions,
  getQuantityConstraints,
  getVolumePricingTiers,
  type QuantityConstraints,
} from "@/lib/product";
import { useProductForm } from "@/lib/product/client";
import type {
  ProductFormVariant,
  QuantityPriceBreak,
  SellingPlanAllocation,
} from "@/lib/product/types";

import { BuyWithShopLogo } from "./buy-with-shop-logo";

interface BuyButtonsProps {
  /** Cart line attributes written with the add (e.g. custom Text / Style). */
  attributes?: ReadonlyArray<{ key: string; value: string }>;
  availableForSale?: boolean;
  buyWithShop?: boolean;
  /** When false, add-to-cart is blocked (empty custom name, invalid text, …). */
  canAdd?: boolean;
  /** Shown under the actions when `canAdd` is false. */
  canAddHint?: string | null;
  fallbackVariant: ProductFormVariant | undefined;
  onAddToCart?: () => void;
  quantityPicker?: boolean;
}

export function BuyButtons({
  attributes,
  availableForSale = true,
  buyWithShop = true,
  canAdd = true,
  canAddHint = null,
  fallbackVariant,
  onAddToCart,
  quantityPicker = true,
}: BuyButtonsProps) {
  const locale = useLocale();
  const t = useT();
  const { formProps, pending, register, selectedVariant: storeVariant } = useProductForm();
  const selectedVariant = storeVariant ?? fallbackVariant;
  const isSelectionUnresolved = !storeVariant;
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const constraints = getQuantityConstraints(selectedVariant);
  const volumeTiers = getVolumePricingTiers(selectedVariant);
  const variantRuleKey = `${selectedVariant?.id ?? ""}:${constraints.min}:${constraints.increment}:${constraints.max}`;
  const [quantityState, setQuantityState] = useState({
    key: variantRuleKey,
    value: constraints.min,
  });
  if (quantityState.key !== variantRuleKey) {
    setQuantityState({
      key: variantRuleKey,
      value: clampQuantityToRule(quantityState.value, constraints),
    });
  }
  const quantity =
    quantityState.key === variantRuleKey
      ? quantityState.value
      : clampQuantityToRule(quantityState.value, constraints);
  const setQuantity = (next: number) =>
    setQuantityState({
      key: variantRuleKey,
      value: clampQuantityToRule(next, constraints),
    });
  const [purchaseOption, setPurchaseOption] = useState("");
  const { plans, selectedPlan } = getProductPurchaseOptions(selectedVariant, purchaseOption);
  const missingRequiredPlan = Boolean(selectedVariant?.requiresSellingPlan && !selectedPlan);
  const { openOverlay } = useCartDrawer();
  const rowRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      setShowSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsBuyingNow(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);
  if (!selectedVariant) {
    return null;
  }
  const requiresBundleConfiguration = selectedVariant.requiresBundleConfiguration;
  const isOutOfStock = !selectedVariant.availableForSale;
  // Keep href while buying: removing it during the click cancels the anchor's navigation.
  const buyNowUrl = getShopPayButtonUrl({
    disabled: isSelectionUnresolved || isOutOfStock || requiresBundleConfiguration || pending,
    variants: [{ id: selectedVariant.id, quantity }],
  });
  const getButtonText = () => {
    if (pending) return t("Adding to Cart...");
    if (isSelectionUnresolved) return t("Add to Cart");
    if (requiresBundleConfiguration) return t("Choose bundle items");
    if (missingRequiredPlan) return t("Subscription unavailable");
    if (isOutOfStock) return t("Out of Stock");
    return t("Add to Cart");
  };
  return (
    <form
      {...formProps({
        beforeSubmit: (event) => {
          if (
            isSelectionUnresolved ||
            isOutOfStock ||
            requiresBundleConfiguration ||
            missingRequiredPlan ||
            !canAdd ||
            pending
          ) {
            event.preventDefault();
            return;
          }
          onAddToCart?.();
          openOverlay();
          const price = selectedPlan?.price ?? selectedVariant.price;
          watchGa4Add({
            baselineVersion: cartSnapshotVersion(),
            currency: price.currencyCode,
            previousQuantity: variantQuantity(readCartSnapshot(), selectedVariant.id),
            productId: selectedVariant.product.id,
            productName: selectedVariant.product.title,
            unitPrice: price.amount,
            variantId: selectedVariant.id,
            variantTitle: selectedVariant.title,
          });
        },
      })}
      className="grid gap-2.5"
    >
      <PurchaseOptions
        disabled={pending || isSelectionUnresolved}
        onSelect={setPurchaseOption}
        plans={plans}
        price={selectedVariant.price}
        requiresSellingPlan={selectedVariant.requiresSellingPlan}
        selectedPlan={selectedPlan}
      />
      <VolumePricing
        constraints={constraints}
        disabled={pending || isSelectionUnresolved}
        onSelectQuantity={quantityPicker ? setQuantity : undefined}
        quantity={quantity}
        tiers={volumeTiers}
      />
      <input type="hidden" name="sellingPlanId" value={selectedPlan?.sellingPlan.id ?? ""} />
      <input type="hidden" {...register("merchandiseId", {})} />
      <input type="hidden" {...register("quantity", { value: quantity })} />
      {(attributes ?? []).map((attribute) => (
        <input
          key={attribute.key}
          type="hidden"
          {...register("attributeValue", { key: attribute.key, value: attribute.value })}
        />
      ))}
      <div ref={rowRef} className="flex flex-wrap gap-2.5">
        {quantityPicker ? (
          <div
            aria-label={t("Item quantity")}
            className="grid h-12 w-32 shrink-0 grid-cols-[3rem_2rem_3rem] rounded-lg bg-background ring-1 ring-border ring-inset"
            role="group"
          >
            <button
              type="button"
              aria-label={t("Decrease quantity")}
              className="flex size-12 cursor-pointer items-center justify-center p-0 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={quantity <= constraints.min}
              onClick={() => setQuantity(quantity - constraints.increment)}
            >
              <MinusIcon className="size-4 shrink-0" />
            </button>
            <span
              aria-live="polite"
              className="flex h-12 w-8 items-center justify-center text-sm font-medium tabular-nums"
              role="status"
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label={t("Increase quantity")}
              className="flex size-12 cursor-pointer items-center justify-center p-0 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={quantity >= constraints.max}
              onClick={() => setQuantity(quantity + constraints.increment)}
            >
              <PlusIcon className="size-4 shrink-0" />
            </button>
          </div>
        ) : null}
        <Button
          {...register("addToCart", {})}
          data-selection-unresolved={isSelectionUnresolved && !pending}
          disabled={
            isSelectionUnresolved ||
            isOutOfStock ||
            requiresBundleConfiguration ||
            missingRequiredPlan ||
            !canAdd ||
            pending
          }
          className="h-12 min-w-40 flex-1 justify-center data-[selection-unresolved=true]:disabled:opacity-100"
        >
          {getButtonText()}
        </Button>
      </div>
      {!canAdd && canAddHint ? <p className="text-xs text-muted-foreground">{canAddHint}</p> : null}
      {buyWithShop && !selectedPlan && !selectedVariant.requiresSellingPlan ? (
        <a
          aria-busy={isBuyingNow || undefined}
          aria-disabled={buyNowUrl ? undefined : true}
          aria-label={t("Buy with Shop Pay")}
          className={cn(
            "flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-shop px-4 text-white transition-colors hover:bg-shop/85 aria-busy:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-[selection-unresolved=true]:aria-disabled:opacity-100",
            !availableForSale && "invisible",
          )}
          data-selection-unresolved={isSelectionUnresolved}
          href={buyNowUrl ?? undefined}
          onClick={(event) => {
            if (!buyNowUrl || isBuyingNow) {
              event.preventDefault();
              return;
            }
            event.preventDefault();
            setIsBuyingNow(true);
            const checkoutUrl = buyNowUrl;
            const privacyControl =
              (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl ===
              true;
            const finish = (url: string) => {
              const go = (destination: string) => {
                window.location.href = checkoutUrlForLocale(destination, locale);
              };
              void import("@/lib/analytics/client")
                .then((analytics) => {
                  go(analytics.decorateCheckoutUrlFromBrowser(url));
                })
                .catch(() => {
                  go(url);
                });
            };
            if (!process.env.NEXT_PUBLIC_META_PIXEL_ID && !privacyControl) {
              finish(checkoutUrl);
              return;
            }
            void import("@/lib/meta/client")
              .then(async (mod) => {
                try {
                  if (process.env.NEXT_PUBLIC_META_PIXEL_ID) {
                    mod.beginMeta();
                    await mod.whenConsentKnown(800);
                    mod.trackInitiateCheckout({
                      currency: selectedVariant.price.currencyCode,
                      lines: [
                        {
                          price: selectedVariant.price.amount,
                          quantity,
                          variantId: selectedVariant.id,
                        },
                      ],
                      value: Number(selectedVariant.price.amount) * quantity,
                    });
                  }
                } catch {
                  // The permalink still has to carry consent when InitiateCheckout fails.
                }
                finish(
                  mod.checkoutUrlWithMetaConsent(checkoutUrl, mod.readStorefrontMetaConsent()),
                );
              })
              .catch(() => {
                finish(checkoutUrl);
              });
          }}
          rel="nofollow"
        >
          {isBuyingNow ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              <span className="sr-only">
                <T k="Buy with" />
              </span>
              <BuyWithShopLogo aria-hidden="true" className="h-auto w-24.5" />
            </>
          )}
        </a>
      ) : null}
      <div
        aria-hidden={!showSticky}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur transition-transform duration-300 md:hidden",
          showSticky ? "translate-y-0" : "pointer-events-none invisible translate-y-full",
        )}
      >
        <span className="shrink-0 text-base font-semibold tabular-nums">
          {formatPrice(selectedVariant.price, formatLocale(locale))}
        </span>
        <Button
          type="button"
          tabIndex={showSticky ? 0 : -1}
          disabled={
            isOutOfStock || requiresBundleConfiguration || missingRequiredPlan || !canAdd || pending
          }
          className="h-12 flex-1 justify-center"
          onClick={() => {
            if (isSelectionUnresolved || !canAdd) {
              rowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
              return;
            }
            rowRef.current
              ?.querySelector<HTMLButtonElement>(
                'button[type="submit"], button:not([type="button"])',
              )
              ?.click();
          }}
        >
          {getButtonText()}
        </Button>
      </div>
    </form>
  );
}

interface PurchaseOptionsProps {
  disabled?: boolean;
  onSelect?: (id: string) => void;
  plans: SellingPlanAllocation[];
  price: Money;
  requiresSellingPlan: boolean;
  selectedPlan: SellingPlanAllocation | undefined;
}

export function PurchaseOptions({
  disabled = false,
  onSelect,
  plans,
  price,
  requiresSellingPlan,
  selectedPlan,
}: PurchaseOptionsProps) {
  const t = useT();
  const locale = useLocale();
  const purchaseOptionId = useId();
  if (plans.length === 0) return null;

  return (
    <fieldset className="grid gap-2.5" disabled={disabled}>
      <legend className="pb-2.5 text-sm font-medium">
        <T k="Purchase options" />
      </legend>
      {[
        ...(!requiresSellingPlan ? [{ id: "", name: "One-time purchase", price }] : []),
        ...plans.map((allocation) => ({
          id: allocation.sellingPlan.id,
          name: allocation.sellingPlan.name,
          price: allocation.price,
        })),
      ].map((option) => (
        <label
          key={option.id}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border p-4 has-checked:border-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
          <input
            type="radio"
            name={purchaseOptionId}
            value={option.id}
            checked={(selectedPlan?.sellingPlan.id ?? "") === option.id}
            onChange={onSelect ? () => onSelect(option.id) : undefined}
            readOnly={!onSelect}
            className="size-4 cursor-pointer accent-foreground disabled:cursor-not-allowed"
          />
          <span className="flex flex-1 flex-wrap items-center justify-between gap-2.5 text-sm">
            <span>{option.name}</span>
            <span className="tabular-nums">{formatPrice(option.price, formatLocale(locale))}</span>
          </span>
        </label>
      ))}
      {selectedPlan ? (
        <p className="text-sm text-muted-foreground">
          {t("Recurring purchase.")}{" "}
          {selectedPlan.sellingPlan.description || t("Subscription details are shown at checkout.")}
        </p>
      ) : null}
    </fieldset>
  );
}

interface VolumePricingProps {
  constraints: QuantityConstraints;
  disabled?: boolean;
  onSelectQuantity?: (quantity: number) => void;
  quantity: number;
  tiers: QuantityPriceBreak[];
}

export function VolumePricing({
  constraints,
  disabled = false,
  onSelectQuantity,
  quantity,
  tiers,
}: VolumePricingProps) {
  const t = useT();
  const locale = useLocale();
  if (!constraints.hasCustomRules && tiers.length === 0) return null;

  const rules: string[] = [];
  if (constraints.increment > 1) rules.push(t("Increments of {n}", { n: constraints.increment }));
  if (constraints.min > 1) rules.push(t("Min {n}", { n: constraints.min }));
  if (constraints.maximum !== undefined) rules.push(t("Max {n}", { n: constraints.maximum }));

  const activeTierIndex = getActiveVolumeTierIndex(tiers, quantity);

  return (
    <div
      className="overflow-hidden rounded-lg border border-border text-sm"
      data-slot="volume-pricing"
    >
      <div className="grid gap-0.5 bg-muted/40 px-4 py-2.5">
        <p className="font-medium text-foreground">
          {tiers.length > 0 ? t("Volume pricing") : t("Quantity rules")}
        </p>
        {rules.length > 0 ? (
          <p className="text-xs text-muted-foreground">{rules.join(" · ")}</p>
        ) : null}
      </div>
      {tiers.length > 0 ? (
        <ul className="grid divide-y divide-border border-t border-border">
          {tiers.map((tier, index) => {
            const isActive = index === activeTierIndex;
            const rowClasses = cn(
              "flex w-full items-center justify-between gap-2.5 px-4 py-2 text-start transition-colors",
              isActive
                ? "bg-muted/50 font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/30 hover:text-foreground",
            );
            const content = (
              <>
                <span className="tabular-nums">{`${tier.minimumQuantity}+`}</span>
                <span className="flex items-center gap-1.5 font-mono tabular-nums tracking-tight">
                  {isActive ? <CheckIcon aria-hidden="true" className="size-3.5 shrink-0" /> : null}
                  <span>
                    {t("{price} / ea", {
                      price: formatPrice(tier.price, formatLocale(locale)),
                    })}
                  </span>
                </span>
              </>
            );
            return (
              <li key={tier.minimumQuantity}>
                {onSelectQuantity ? (
                  <button
                    aria-current={isActive ? "true" : undefined}
                    className={cn(rowClasses, "cursor-pointer disabled:cursor-not-allowed")}
                    disabled={disabled}
                    onClick={() => onSelectQuantity(tier.minimumQuantity)}
                    type="button"
                  >
                    {content}
                  </button>
                ) : (
                  <div className={rowClasses}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
