"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { publishProductViewed } from "@/components/analytics/trackers";
import { ProductInfoOptions } from "@/components/product-detail/product-info";
import { ProductPrice } from "@/components/product-detail/product-price";
import { UnitPrice } from "@/components/product/price";
import { ga4EcommerceParams, ga4EventOnce } from "@/lib/analytics/ga4-events";
import { localizeHref } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/client";
import { enqueueMeta } from "@/lib/meta/queue";
import { buildProductUrl, replaceProductSelectionUrl } from "@/lib/product";
import { ProductProvider, useProduct, useProductSelection } from "@/lib/product/client";
import type {
  OptionGroupState,
  ProductFormInput,
  ProductFormSwatch,
  ProductFormVariant,
} from "@/lib/product/types";

export function ProductForm({
  children,
  product,
}: {
  children: ReactNode;
  product: ProductFormInput;
}) {
  const router = useRouter();
  const locale = useLocale();
  const searchParams = useSearchParams();
  const selection = useProductSelection();
  return (
    <ProductProvider
      product={product}
      onSelect={(result) => {
        const handle = result.selectedVariant?.product.handle ?? product.handle;
        const href = localizeHref(
          locale,
          buildProductUrl(handle, result.selectedOptions, searchParams),
        );
        if (handle !== product.handle) {
          router.replace(href, { scroll: false });
          return;
        }
        selection?.select(result.selectedOptions);
        replaceProductSelectionUrl(href);
      }}
    >
      <SelectedVariantView
        productId={product.id}
        title={product.title}
        vendor={product.vendor ?? ""}
      />
      {children}
    </ProductProvider>
  );
}

// The first variant is already reported from the server payload. Later picks stay on this page, so report them here.
function SelectedVariantView({
  productId,
  title,
  vendor,
}: {
  productId: string;
  title: string;
  vendor: string;
}) {
  const { selectedVariant } = useProduct();
  const seenVariant = useRef<string | null>(null);
  const variantId = selectedVariant?.id;
  const amount = selectedVariant?.price.amount;
  const currency = selectedVariant?.price.currencyCode;
  const variantTitle = selectedVariant?.title ?? "";
  const viewedProductId = selectedVariant?.product.id ?? productId;
  const viewedTitle = selectedVariant?.product.title ?? title;

  useEffect(() => {
    if (!variantId) return;
    if (seenVariant.current === null) {
      seenVariant.current = variantId;
      return;
    }
    if (seenVariant.current === variantId) return;
    if (!amount || !currency || !variantTitle) return;
    seenVariant.current = variantId;
    const stopShopify = publishProductViewed({
      id: viewedProductId,
      price: { amount, currencyCode: currency },
      quantity: 1,
      title: viewedTitle,
      variantId,
      variantTitle,
      vendor,
    });
    const params = ga4EcommerceParams({
      currency,
      items: [
        {
          id: variantId,
          name: viewedTitle,
          price: amount,
          productId: viewedProductId,
          quantity: 1,
          variant: variantTitle,
        },
      ],
    });
    const stopGa4 = params ? ga4EventOnce("view_item", params) : () => {};
    if (process.env.NEXT_PUBLIC_META_PIXEL_ID) {
      const eventTime = Math.floor(Date.now() / 1000);
      const sourceUrl = window.location.href;
      enqueueMeta(`view:${variantId}`, () => {
        void import("@/lib/meta/client").then((mod) => {
          mod.trackViewContent({
            currency,
            eventTime,
            price: amount,
            productId,
            sourceUrl,
            title,
            variantId,
          });
        });
      });
    }
    return () => {
      stopShopify();
      stopGa4();
    };
  }, [
    amount,
    currency,
    productId,
    title,
    variantId,
    variantTitle,
    vendor,
    viewedProductId,
    viewedTitle,
  ]);
  return null;
}

interface ProductFormOptionsProps {
  handle: string;
}

export function ProductFormOptions({ handle }: ProductFormOptionsProps) {
  const locale = useLocale();
  const { options, selectOption } = useProduct();
  const optionGroups: OptionGroupState[] = options.map((option) => ({
    name: option.name,
    values: option.values.map((value) => {
      const swatch = value.swatch as ProductFormSwatch | undefined;
      return {
        available: value.available,
        crossProduct: value.handle !== handle,
        exists: value.exists,
        href: buildProductUrl(value.handle, value.selectedOptions),
        image: swatch?.variantImage,
        name: value.name,
        selected: value.selected,
        swatch: swatch ? { color: swatch.color, image: swatch.image } : undefined,
      };
    }),
  }));
  return <ProductInfoOptions locale={locale} options={optionGroups} onSelectValue={selectOption} />;
}

export function ProductFormPrice({
  fallbackVariant,
}: {
  fallbackVariant: Pick<ProductFormVariant, "compareAtPrice" | "price" | "unitPrice"> | undefined;
}) {
  const { selectedVariant } = useProduct();
  const variant = selectedVariant ?? fallbackVariant;
  if (!variant) return null;
  return (
    <ProductPrice
      amount={variant.price.amount}
      currencyCode={variant.price.currencyCode}
      compareAtAmount={variant.compareAtPrice?.amount}
      unitPrice={variant.unitPrice}
    />
  );
}

export function ProductFormUnitPrice({
  fallbackVariant,
}: {
  fallbackVariant: Pick<ProductFormVariant, "unitPrice"> | undefined;
}) {
  const { selectedVariant } = useProduct();
  const unitPrice = (selectedVariant ?? fallbackVariant)?.unitPrice;
  if (!unitPrice) return null;
  return (
    <div className="grid pt-0.5" data-slot="product-info-unit-price">
      <UnitPrice className="text-sm" unitPrice={unitPrice} />
    </div>
  );
}
