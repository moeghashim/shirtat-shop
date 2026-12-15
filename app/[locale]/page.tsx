import type { Metadata } from "next";

import { DesignBand } from "@/components/home/design-band";
import { FeaturedDesigner } from "@/components/home/featured-designer";
import { GiftGuideLink } from "@/components/home/gift-link";
import { Hero } from "@/components/home/hero";
import { Inspiration } from "@/components/home/inspiration";
import { PrintMethods } from "@/components/home/print-methods";
import {
  CategoryTiles,
  DesignersAndSell,
  NewArrivals,
  ProductTypeRow,
} from "@/components/home/sections";
import { SenatorLaunch } from "@/components/home/senator";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { getLocale } from "@/lib/i18n/server";
import { buildAlternates, buildOpenGraph, siteOgImages } from "@/lib/seo";

const HOME_SEO = {
  ar: {
    description:
      "تيشيرتات وهوديز بخط عربي يُقرأ من أول نظرة، وهدايا تحمل اسمًا أو بيت شعر. السعر على كل قطعة، والاسم يُكتب من صفحة التصميم قبل أن تضيفها إلى السلة.",
    title: "تسوق تيشيرتات وهوديز عربية وهدايا تُهدى لك | شيرتات",
  },
  en: {
    description:
      "Shop Arabic t-shirts and hoodies with calligraphy you can read, and gifts for a name or a line of poetry. The price is shown on every piece.",
    title: "Shop Arabic T-Shirts, Hoodies, and Gifts | Shirtat",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { description, title } = HOME_SEO[locale];
  return {
    title: { absolute: title },
    description,
    alternates: buildAlternates({ locale, pathname: "/" }),
    openGraph: buildOpenGraph({
      locale,
      title,
      description,
      url: locale === "ar" ? "/ar" : "/",
      type: "website",
    }),
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: siteOgImages(locale).map((image) => image.url),
    },
  };
}

export default async function HomePage() {
  return (
    <Page className="pt-0">
      <Sections>
        <Hero />

        <DesignBand />

        <SenatorLaunch />

        <CategoryTiles />

        <NewArrivals />

        <FeaturedDesigner />

        <ProductTypeRow />

        <GiftGuideLink />

        <PrintMethods />

        <Inspiration />

        <DesignersAndSell />
      </Sections>
    </Page>
  );
}
