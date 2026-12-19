import { shopConfig } from "@/lib/config";
import { commerceLocale, localizePath, type Locale } from "@/lib/i18n";
import { localizeProductTitle } from "@/lib/i18n/product";
import { escapeMarkdown } from "@/lib/markdown";
import { GUIDE_UPDATED_LABEL } from "@/lib/seo/paths";

import { guideDirectAnswer, guideShop, guideVisibleFaqs } from "./fields";
import { guidePrice } from "./index";
import { FAQ, PATH, picksForHeading } from "./ramadan-eid";
import { guideRails } from "./select";
import { guidePrices, loadGuideSources } from "./server";
import type { Guide, RailProduct } from "./types";
import { pick } from "./types";

function abs(locale: Locale, path: string): string {
  return `${shopConfig.site.url}${localizePath(locale, path)}`;
}

function productLine(product: RailProduct, locale: Locale): string {
  const title = localizeProductTitle(product.title, locale);
  return `- [${escapeMarkdown(title)}](${abs(locale, `/products/${product.handle}`)}) — ${escapeMarkdown(guidePrice(product, locale))}`;
}

export async function guideToMarkdown(guide: Guide, locale: Locale): Promise<string> {
  const { catalog, occasions } = await loadGuideSources(guide.match, commerceLocale(locale));
  const rails = guideRails(guide, catalog, occasions);
  const hasProducts = rails.some((rail) => rail.products.length > 0);
  const hasNote = rails.some((rail) => rail.note);
  const prices =
    guide.path === PATH
      ? await guidePrices(commerceLocale(locale), locale)
      : new Map<string, string>();
  const answer = guideDirectAnswer(guide, locale);
  const shop = guideShop(guide, locale);
  const blocks = [
    `# ${escapeMarkdown(pick(guide.h1, locale))}`,
    escapeMarkdown(
      `${shopConfig.site.name} · ${locale === "ar" ? GUIDE_UPDATED_LABEL.ar : GUIDE_UPDATED_LABEL.en}`,
    ),
    answer ? escapeMarkdown(answer) : "",
    ...guide.intro.map((paragraph) => escapeMarkdown(pick(paragraph, locale))),
    ...(shop
      ? [
          `## ${escapeMarkdown(shop.heading)}`,
          ...shop.links.map(
            (link) => `- [${escapeMarkdown(pick(link.label, locale))}](${abs(locale, link.href)})`,
          ),
        ]
      : []),
    ...guide.sections.flatMap((section) => {
      const heading = pick(section.heading, locale);
      const picks = guide.path === PATH ? picksForHeading(pick(section.heading, "en")) : [];
      return [
        `## ${escapeMarkdown(heading)}`,
        ...section.paragraphs.map((paragraph) => escapeMarkdown(pick(paragraph, locale))),
        ...picks.flatMap((item) => {
          const title = pick(item.title, locale);
          const price = item.handle ? prices.get(item.handle) : undefined;
          const lines = [`- [${escapeMarkdown(title)}](${abs(locale, item.href)})`];
          if (price) lines.push(escapeMarkdown(price));
          lines.push(escapeMarkdown(pick(item.blurb, locale)));
          return lines;
        }),
      ];
    }),
    ...(guide.path === PATH
      ? FAQ.flatMap((item) => [
          `## ${escapeMarkdown(pick(item.question, locale))}`,
          escapeMarkdown(pick(item.answer, locale)),
        ])
      : guideVisibleFaqs(guide, locale).flatMap((item) => [
          `## ${escapeMarkdown(item.question)}`,
          escapeMarkdown(item.answer),
        ])),
    ...rails.flatMap((rail) => {
      const lines = [`## ${escapeMarkdown(pick(rail.heading, locale))}`];
      if (rail.note) lines.push(escapeMarkdown(pick(rail.note, locale)));
      lines.push(...rail.products.map((product) => productLine(product, locale)));
      return lines;
    }),
    !hasProducts && !hasNote && guide.match.kind !== "none"
      ? escapeMarkdown(pick(guide.empty, locale))
      : "",
    ...guide.links.map(
      (link) => `- [${escapeMarkdown(pick(link.label, locale))}](${abs(locale, link.href)})`,
    ),
  ];
  return `${blocks.filter(Boolean).join("\n\n")}\n`;
}
