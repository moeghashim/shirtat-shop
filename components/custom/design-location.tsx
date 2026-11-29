"use client";

import { useEffect } from "react";

import { type CustomKind } from "@/lib/custom/products";
import { DESIGN_STYLES } from "@/lib/custom/styles";
import type { ProductFormInput } from "@/lib/product/types";

/** Reads ?product= once the builder has a product for that kind. */
export function useDesignProductFromQuery(
  products: Record<CustomKind, ProductFormInput | null>,
  setKind: (kind: CustomKind) => void,
) {
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("product");
    if ((wanted === "mug" || wanted === "hoodie" || wanted === "tee") && products[wanted]) {
      setKind(wanted);
    }
  }, [products, setKind]);
}

/** Reads ?style= and the location hash, and follows later hash changes. */
export function useDesignStyleFromLocation(setStyleId: (id: number) => void) {
  useEffect(() => {
    const apply = () => {
      const raw = (
        window.location.hash.replace(/^#/, "") ||
        new URLSearchParams(window.location.search).get("style") ||
        ""
      ).toLowerCase();
      if (!raw) return;
      const name =
        raw === "kufic" || raw === "modern-kufic" ? "modern kufic" : raw.replace(/-/g, " ");
      const style = DESIGN_STYLES.find(
        (item) => item.nameEn.toLowerCase() === name || String(item.id) === raw,
      );
      if (style) setStyleId(style.id);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [setStyleId]);
}
