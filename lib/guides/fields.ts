import type { Locale } from "@/lib/i18n";

import type { Guide, GuideLink } from "./types";
import { pick } from "./types";

function localeText(text: { ar: string; en: string } | undefined, locale: Locale): string {
  if (!text) return "";
  return pick(text, locale).trim();
}

/** Document title. A blank `metaTitle` for this locale keeps `seoTitle`. */
export function guideMetaTitle(guide: Guide, locale: Locale): string {
  return localeText(guide.metaTitle, locale) || pick(guide.seoTitle, locale);
}

/** Meta description. A blank `metaDescription` for this locale keeps `seoDescription`. */
export function guideMetaDescription(guide: Guide, locale: Locale): string {
  return localeText(guide.metaDescription, locale) || pick(guide.seoDescription, locale);
}

export function guideDirectAnswer(guide: Guide, locale: Locale): string {
  return localeText(guide.directAnswer, locale);
}

export function isShopHref(href: string): boolean {
  const path = href.trim();
  return (
    path === "/collections" ||
    path === "/products" ||
    path.startsWith("/collections/") ||
    path.startsWith("/products/")
  );
}

/** Shop-this block. Omitted unless this locale has a heading and at least one product or collection link. */
export function guideShop(
  guide: Guide,
  locale: Locale,
): { heading: string; links: GuideLink[] } | null {
  if (!guide.shop) return null;
  const heading = localeText(guide.shop.heading, locale);
  if (!heading) return null;
  const links = guide.shop.links.filter(
    (link) => isShopHref(link.href) && localeText(link.label, locale),
  );
  if (links.length === 0) return null;
  return { heading, links };
}

/**
 * FAQPage entries. Prefer authored `faqs`; otherwise the visible h1 plus `directAnswer`
 * (glossary and other short guides).
 */
export function guideFaq(guide: Guide, locale: Locale): { answer: string; question: string }[] {
  if (guide.faqs?.length) {
    return guide.faqs
      .map((item) => ({
        answer: localeText(item.answer, locale),
        question: localeText(item.question, locale),
      }))
      .filter((item) => item.answer && item.question);
  }
  const answer = guideDirectAnswer(guide, locale);
  const question = pick(guide.h1, locale).trim();
  if (!answer || !question) return [];
  return [{ answer, question }];
}

/** Visible FAQ blocks. Authored `faqs` only; the h1/`directAnswer` pair stays in the header. */
export function guideVisibleFaqs(
  guide: Guide,
  locale: Locale,
): { answer: string; question: string }[] {
  if (!guide.faqs?.length) return [];
  return guideFaq(guide, locale);
}

/**
 * DefinedTerm name and description for a glossary term.
 * Emitted only when `term` appears in the visible h1 or direct answer.
 */
export function guideDefinedTerm(
  guide: Guide,
  locale: Locale,
): { description: string; name: string } | null {
  if (!guide.path.startsWith("/glossary/")) return null;
  const name = localeText(guide.term, locale);
  const description = guideDirectAnswer(guide, locale);
  if (!name || !description) return null;
  const visible = `${pick(guide.h1, locale)}\n${description}`.toLocaleLowerCase("en-US");
  if (!visible.includes(name.toLocaleLowerCase("en-US"))) return null;
  return { description, name };
}
