import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import {
  guideDefinedTerm,
  guideDirectAnswer,
  guideFaq,
  guideMetaDescription,
  guideShop,
} from "@/lib/guides/fields";
import { FAQ, PATH, PICKS, picksForHeading } from "@/lib/guides/ramadan-eid";
import type { GuidePick } from "@/lib/guides/ramadan-eid";
import { guideRails } from "@/lib/guides/select";
import { getGuideCatalog, loadGuideSources } from "@/lib/guides/server";
import type { Guide, GuideProduct } from "@/lib/guides/types";
import { pick } from "@/lib/guides/types";
import { formatLocale, type Locale } from "@/lib/i18n";
import { getCommerceLocale } from "@/lib/i18n/server";
import { formatPrice } from "@/lib/money";
import { GUIDE_LASTMOD } from "@/lib/seo/paths";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  definedTermJsonLd,
  faqPageJsonLd,
  itemListJsonLd,
} from "@/lib/seo/product";

import { GuideRails } from "./product-rail";

export function GuideArticleSkeleton() {
  return (
    <Page aria-busy="true">
      <Container>
        <div className="grid gap-10">
          <div className="grid gap-3">
            <Skeleton className="h-10 w-2/3 max-w-xl sm:h-12" />
            <Skeleton className="h-5 w-full max-w-3xl" />
            <Skeleton className="h-5 w-full max-w-3xl" />
            <Skeleton className="h-5 w-4/5 max-w-2xl" />
          </div>
          <div className="grid gap-3">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-full max-w-3xl" />
            <Skeleton className="h-5 w-5/6 max-w-3xl" />
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {["a", "b", "c", "d"].map((slot) => (
              <div className="grid gap-2" key={slot}>
                <Skeleton className="aspect-square w-full rounded-2xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Page>
  );
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(https:\/\/\S+)/);
  return (
    <p className="max-w-3xl leading-7">
      {parts.map((part) =>
        part.startsWith("https://") ? (
          <a
            className="underline underline-offset-4"
            href={part}
            key={part}
            rel="noopener"
            target="_blank"
          >
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  );
}

function shownPrice(product: GuideProduct, locale: Locale): string {
  const price = formatPrice(product.price, formatLocale(locale));
  const ranged = product.maxPrice.amount !== product.price.amount;
  return ranged ? (locale === "ar" ? `من ${price}` : `From ${price}`) : price;
}

function PickList({
  locale,
  picks,
  prices,
}: {
  locale: Locale;
  picks: GuidePick[];
  prices: Map<string, string>;
}) {
  return (
    <ul className="grid gap-4">
      {picks.map((item) => {
        const price = (item.handle && prices.get(item.handle)) || item.priceFrom;
        return (
          <li className="grid gap-1" key={item.href}>
            <Link className="font-medium underline underline-offset-4" href={item.href}>
              {pick(item.title, locale)}
            </Link>
            {price ? <p className="text-sm text-muted-foreground">{price}</p> : null}
            <p className="max-w-3xl leading-7">{pick(item.blurb, locale)}</p>
          </li>
        );
      })}
    </ul>
  );
}

export async function GuideArticle({ guide, locale }: { guide: Guide; locale: Locale }) {
  const commerce = await getCommerceLocale();
  const { catalog, occasions } = await loadGuideSources(guide.match, commerce);
  const ramadan = guide.path === PATH;
  const livePrices = new Map<string, string>();
  if (ramadan) {
    const priced = await getGuideCatalog(commerce);
    if (priced.ok) {
      for (const product of priced.products) {
        livePrices.set(product.handle, shownPrice(product, locale));
      }
    }
  }
  const rails = guideRails(guide, catalog, occasions);
  const hasProducts = rails.some((rail) => rail.products.length > 0);
  const hasNote = rails.some((rail) => rail.note);
  const showEmpty = !hasProducts && !hasNote && guide.match.kind !== "none";
  const products = rails.flatMap((rail) => rail.products);
  const title = pick(guide.h1, locale);
  const answer = guideDirectAnswer(guide, locale);
  const shop = guideShop(guide, locale);
  const faqs = ramadan
    ? FAQ.map((item) => ({
        answer: pick(item.answer, locale),
        question: pick(item.question, locale),
      }))
    : guideFaq(guide, locale);
  const productPicks = ramadan ? PICKS.filter((item) => item.href.startsWith("/products/")) : [];
  const term = guideDefinedTerm(guide, locale);
  const description = guideMetaDescription(guide, locale);
  const home = locale === "ar" ? "الرئيسية" : "Home";

  return (
    <Page>
      <script type="application/ld+json">
        {JSON.stringify(
          articleJsonLd({
            dateModified: GUIDE_LASTMOD,
            description,
            headline: title,
            locale,
            path: guide.path,
          }),
        )}
      </script>
      <script type="application/ld+json">
        {JSON.stringify(
          breadcrumbJsonLd(locale, [
            { name: home, path: "/" },
            { name: title, path: guide.path },
          ]),
        )}
      </script>
      {products.length > 0 ? (
        <script type="application/ld+json">
          {JSON.stringify(
            itemListJsonLd(
              locale,
              products.map((product) => ({
                name: product.title,
                path: `/products/${product.handle}`,
              })),
            ),
          )}
        </script>
      ) : null}
      {productPicks.length > 0 ? (
        <script type="application/ld+json">
          {JSON.stringify(
            itemListJsonLd(
              locale,
              productPicks.map((item) => ({
                name: pick(item.title, locale),
                path: item.href,
              })),
            ),
          )}
        </script>
      ) : null}
      {faqs.length > 0 ? (
        <script type="application/ld+json">{JSON.stringify(faqPageJsonLd(faqs))}</script>
      ) : null}
      {term ? (
        <script type="application/ld+json">
          {JSON.stringify(
            definedTermJsonLd({
              description: term.description,
              locale,
              name: term.name,
              path: guide.path,
            }),
          )}
        </script>
      ) : null}
      <Container>
        <article className="grid gap-10">
          <header className="grid gap-3">
            <h1 className="text-3xl font-semibold sm:text-4xl md:text-5xl">
              {pick(guide.h1, locale)}
            </h1>
            {answer ? <p className="max-w-3xl leading-7">{answer}</p> : null}
            {guide.intro.map((paragraph) => (
              <RichText key={pick(paragraph, locale)} text={pick(paragraph, locale)} />
            ))}
          </header>
          {shop ? (
            <section className="grid gap-3">
              <h2 className="text-2xl font-semibold">{shop.heading}</h2>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {shop.links.map((link) => (
                  <li key={link.href}>
                    <Link className="underline underline-offset-4" href={link.href}>
                      {pick(link.label, locale)}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {guide.sections.map((section) => {
            const heading = pick(section.heading, locale);
            const sectionPicks = ramadan ? picksForHeading(pick(section.heading, "en")) : [];
            return (
              <section className="grid gap-3" key={heading}>
                <h2 className="text-2xl font-semibold">{heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <RichText key={pick(paragraph, locale)} text={pick(paragraph, locale)} />
                ))}
                {sectionPicks.length > 0 ? (
                  <PickList locale={locale} picks={sectionPicks} prices={livePrices} />
                ) : null}
              </section>
            );
          })}
          {faqs.length > 0 && ramadan ? (
            <section className="grid gap-6">
              {faqs.map((item) => (
                <div className="grid gap-2" key={item.question}>
                  <h2 className="text-2xl font-semibold">{item.question}</h2>
                  <p className="max-w-3xl leading-7">{item.answer}</p>
                </div>
              ))}
            </section>
          ) : null}
          <GuideRails locale={locale} rails={rails} />
          {showEmpty ? <p className="max-w-3xl leading-7">{pick(guide.empty, locale)}</p> : null}
          {guide.links.length > 0 ? (
            <nav className="flex flex-wrap gap-x-5 gap-y-2">
              {guide.links.map((link) => (
                <Link className="underline underline-offset-4" href={link.href} key={link.href}>
                  {pick(link.label, locale)}
                </Link>
              ))}
            </nav>
          ) : null}
        </article>
      </Container>
    </Page>
  );
}
