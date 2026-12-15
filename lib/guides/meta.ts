import type { Metadata } from "next";

import type { Locale } from "@/lib/i18n";
import { localizePath } from "@/lib/i18n";
import { buildAlternates, buildOpenGraph, siteOgImages } from "@/lib/seo";

import { guideMetaDescription, guideMetaTitle } from "./fields";
import type { Guide } from "./types";

export function guideMetadata(guide: Guide, locale: Locale): Metadata {
  const description = guideMetaDescription(guide, locale);
  const title = guideMetaTitle(guide, locale);
  return {
    alternates: buildAlternates({ locale, markdown: true, pathname: guide.path }),
    description,
    openGraph: buildOpenGraph({
      description,
      locale,
      title,
      type: "article",
      url: localizePath(locale, guide.path),
    }),
    title: { absolute: title },
    ...(guide.metaDescription || guide.metaTitle
      ? {
          twitter: {
            card: "summary_large_image" as const,
            description,
            images: siteOgImages(locale).map((image) => image.url),
            title,
          },
        }
      : {}),
  };
}
