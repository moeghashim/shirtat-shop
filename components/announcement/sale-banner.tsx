import type { ReactNode } from "react";

import { saleAnnouncementBootScript } from "@/lib/announcement";

import { SaleAnnouncementGuard } from "./sale-banner-client";

export const SALE_BANNER_LINK_CLASS =
  "cursor-pointer px-5 py-2 text-center text-xs leading-5 text-primary-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-foreground sm:text-sm sm:leading-6 lg:px-10";

export function SaleBanner({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        id="sale-announcement-boot"
        // oxlint-disable-next-line react/no-danger -- static first-party script, no merchant text
        dangerouslySetInnerHTML={{ __html: saleAnnouncementBootScript() }}
      />
      <SaleAnnouncementGuard />
      <div
        className="bg-primary pt-[env(safe-area-inset-top,0px)] text-primary-foreground"
        data-sale-banner=""
        id="sale-announcement"
      >
        {children}
      </div>
    </>
  );
}
