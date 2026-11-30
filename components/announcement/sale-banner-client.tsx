"use client";

import { useLayoutEffect } from "react";

import { SALE_ANNOUNCEMENT_ATTRIBUTE, isSaleAnnouncementVisible } from "@/lib/announcement";

export function SaleAnnouncementGuard() {
  useLayoutEffect(() => {
    // Dev Strict Mode clears the attribute the boot script set on html.
    if (!isSaleAnnouncementVisible(Date.now())) {
      document.documentElement.setAttribute(SALE_ANNOUNCEMENT_ATTRIBUTE, "off");
    }
  }, []);
  return null;
}
