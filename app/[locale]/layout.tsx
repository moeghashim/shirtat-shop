import { BotIdClient } from "botid/client";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, El_Messiri } from "next/font/google";

import "../globals.css";
import { Suspense } from "react";

import { ActionBar } from "@/components/action-bar";
import { AgentButton } from "@/components/agent/agent-button";
import { AnalyticsComponents } from "@/components/analytics";
import { AdClickCapture } from "@/components/analytics/ad-click-capture";
import { GoogleTag } from "@/components/analytics/google-tag";
import {
  GoogleTagManager,
  GoogleTagManagerNoScript,
} from "@/components/analytics/google-tag-manager";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { SALE_BANNER_LINK_CLASS, SaleBanner } from "@/components/announcement/sale-banner";
import { CartUI } from "@/components/cart/cart-ui";
import { CartProviderWrapper } from "@/components/cart/context";
import { CartStandardActionsScript } from "@/components/cart/standard-actions";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { SiteSchema } from "@/components/schema/site-schema";
import { DescriptionInHead } from "@/components/seo/description";
import { WebMcp } from "@/components/shopify/webmcp";
import { Link } from "@/components/ui/link";
import { SALE_ANNOUNCEMENT_HREF, SALE_ANNOUNCEMENT_LABEL } from "@/lib/announcement";
import { botIdProtectedRoutes } from "@/lib/botid";
import { seedCartData } from "@/lib/cart/server";
import { isShopifyScriptsEnabled, shopConfig } from "@/lib/config";
import { locales, localeDir, translate } from "@/lib/i18n";
import { LocaleProvider } from "@/lib/i18n/client";
import { getCommerceCountry, getLocale } from "@/lib/i18n/server";
import { bingVerificationCode } from "@/lib/indexnow";
import { ogLocale, siteOgImages } from "@/lib/seo";

export const ensureStatic = "prefetch";

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const messiri = El_Messiri({
  display: "swap",
  preload: false,
  subsets: ["arabic", "latin"],
  variable: "--font-messiri",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

export const generateStaticParams = async () => locales.map((locale) => ({ locale }));

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const country = await getCommerceCountry();
  const t = (key: string) => translate(locale, key);
  // Un-awaited: the promise streams to the client provider; never block the shell on it.
  const cartData = seedCartData();
  // Sale script sets data-sale-announcement before paint. Hydration must leave that attribute.
  return (
    <html lang={locale} dir={localeDir(locale)} data-country={country} suppressHydrationWarning>
      <head>
        <GoogleTag />
        <AdClickCapture />
        <DescriptionInHead />
        <link rel="preconnect" href="https://cdn.shopify.com" crossOrigin="" />
        {shopConfig.botid.isEnabled && <BotIdClient protect={botIdProtectedRoutes} />}
        <CartStandardActionsScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${messiri.variable} ${locale === "ar" ? "font-arabic" : "font-sans"} flex min-h-dvh flex-col antialiased`}
      >
        <GoogleTagManagerNoScript />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-100 focus:rounded-md focus:bg-background focus:px-5 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:ring-2 focus:ring-foreground focus:outline-none"
        >
          {t("Skip to content")}
        </a>
        <SiteSchema locale={locale} />

        <LocaleProvider locale={locale}>
          <SaleBanner>
            <Link className={`${SALE_BANNER_LINK_CLASS} block`} href={SALE_ANNOUNCEMENT_HREF}>
              {t(SALE_ANNOUNCEMENT_LABEL)}
            </Link>
          </SaleBanner>
          <CartProviderWrapper cartData={cartData}>
            <Nav />
            <main id="main-content" className="flex flex-1 flex-col min-w-0">
              {children}
            </main>
            <Footer />
            <CartUI />
            <Suspense>
              <ActionBar>{shopConfig.agent.isEnabled && <AgentButton />}</ActionBar>
            </Suspense>
            <Suspense>
              <AnalyticsComponents />
              {/* shirtat: Meta pixel, mounted inside the cart provider */}
              {process.env.NEXT_PUBLIC_META_PIXEL_ID ? <MetaPixel /> : null}
              {/* end shirtat */}
            </Suspense>
            {shopConfig.shopify.webmcp.isEnabled && !isShopifyScriptsEnabled ? <WebMcp /> : null}
          </CartProviderWrapper>
        </LocaleProvider>
        <GoogleTagManager />
      </body>
    </html>
  );
}

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = await getLocale();
  const bing = bingVerificationCode();
  return {
    description: translate(locale, shopConfig.site.description),
    generator: shopConfig.site.name,
    icons: {
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
    },
    manifest: "/site.webmanifest",
    metadataBase: new URL(shopConfig.site.url),
    openGraph: {
      type: "website",
      siteName: shopConfig.site.name,
      title: shopConfig.site.name,
      description: translate(locale, shopConfig.site.description),
      url: locale === "ar" ? "/ar" : "/",
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(locale === "ar" ? "en" : "ar")],
      images: siteOgImages(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: shopConfig.site.name,
      description: translate(locale, shopConfig.site.description),
      images: siteOgImages(locale).map((image) => image.url),
    },
    ...(bing ? { verification: { other: { "msvalidate.01": bing } } } : {}),
    title: {
      default: shopConfig.site.name,
      template: `%s | ${shopConfig.site.name}`,
    },
  };
};
