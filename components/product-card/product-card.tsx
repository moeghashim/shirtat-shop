"use client";

import { useEffect, useRef, useState } from "react";

import { Link } from "@/components/ui/link";
import { useLocale } from "@/lib/i18n/client";
import { describeProductImage } from "@/lib/i18n/product";
import type { ProductCard as ProductCardType } from "@/lib/product/types";

import {
  ProductCardContent,
  ProductCardImage,
  ProductCardImageContainer,
  ProductCardPrice,
  ProductCard as ProductCardRoot,
  ProductCardSkeleton,
  ProductCardTitle,
} from "./components";
import { QuickShop } from "./quick-shop";

export interface ProductCardProps {
  deferUntilNear?: boolean;
  loading?: "eager" | "lazy";
  outOfStockText?: string;
  product: ProductCardType;
  quickShopText?: string;
  sizes?: string;
}

export function ProductCard({
  deferUntilNear = false,
  loading,
  outOfStockText,
  product,
  quickShopText,
  sizes,
}: ProductCardProps) {
  const locale = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(!deferUntilNear);
  useEffect(() => {
    if (!deferUntilNear || near) return;
    const node = frame.current;
    if (!node || typeof IntersectionObserver !== "function") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [deferUntilNear, near]);
  const color = product.defaultVariantSelectedOptions?.find(
    (option) => option.name.toLowerCase() === "color",
  )?.value;
  const href = `/products/${product.handle}`;
  const alt = describeProductImage({
    altText: product.featuredImage?.altText,
    color,
    locale,
    title: product.title,
  });
  // The link is stretched rather than wrapping the card so Quick Shop isn't a button inside an anchor.
  return (
    <ProductCardRoot>
      <ProductCardImageContainer>
        <div ref={frame}>
          <ProductCardImage
            src={product.featuredImage?.url}
            alt={alt}
            color={color}
            fetchPriority={deferUntilNear ? "low" : undefined}
            gallery={product.galleryImages}
            title={product.title}
            height={product.featuredImage?.height}
            loading={loading}
            outOfStock={!product.availableForSale}
            outOfStockText={outOfStockText}
            sizes={sizes}
            suspended={deferUntilNear && !near}
            width={product.featuredImage?.width}
          >
            {quickShopText && product.availableForSale && !product.isGiftCard ? (
              <QuickShop
                handle={product.handle}
                href={href}
                image={product.featuredImage?.url ?? null}
                label={quickShopText}
                title={product.title}
              />
            ) : null}
          </ProductCardImage>
        </div>
        <ProductCardContent>
          <ProductCardTitle>
            <Link href={href} className="after:absolute after:inset-0">
              {product.title}
            </Link>
          </ProductCardTitle>
          <ProductCardPrice
            amount={product.price.amount}
            currencyCode={product.price.currencyCode}
            maxAmount={product.maxPrice.amount}
            compareAtAmount={product.compareAtPrice?.amount}
            compareAtCurrencyCode={product.compareAtPrice?.currencyCode}
          />
        </ProductCardContent>
      </ProductCardImageContainer>
    </ProductCardRoot>
  );
}

export { ProductCardSkeleton };
