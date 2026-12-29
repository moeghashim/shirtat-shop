"use client";

import { useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

import { localizeHref } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/client";
import { prefetchProductImage } from "@/lib/product/client";

interface OptionControlProps extends Omit<ComponentProps<"button">, "href" | "onClick" | "type"> {
  crossProduct?: boolean;
  href: string;
  image?: string;
  onSelect?: () => void;
}

export function OptionControl({
  crossProduct = false,
  href,
  image,
  onSelect,
  ...props
}: OptionControlProps) {
  const locale = useLocale();
  const router = useRouter();
  return (
    <button
      {...props}
      type="button"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }
        if (onSelect && !crossProduct) {
          onSelect();
          return;
        }
        router.replace(localizeHref(locale, href), { scroll: false });
      }}
      onFocus={(event) => {
        prefetchProductImage(image);
        props.onFocus?.(event);
      }}
      onPointerEnter={(event) => {
        prefetchProductImage(image);
        props.onPointerEnter?.(event);
      }}
    />
  );
}
