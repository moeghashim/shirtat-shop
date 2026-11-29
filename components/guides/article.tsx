import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Skeleton } from "@/components/ui/skeleton";
import { guideRails } from "@/lib/guides/select";
import { loadGuideSources } from "@/lib/guides/server";
import type { Guide } from "@/lib/guides/types";
import { pick } from "@/lib/guides/types";
import type { Locale } from "@/lib/i18n";
import { getCommerceLocale } from "@/lib/i18n/server";
import { GUIDE_LASTMOD } from "@/lib/seo/paths";
import { articleJsonLd, breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/product";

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

export async function GuideArticle({ guide, locale }: { guide: Guide; locale: Locale }) {
  const { catalog, occasions } = await loadGuideSources(guide.match, await getCommerceLocale());
  const rails = guideRails(guide, catalog, occasions);
  const hasProducts = rails.some((rail) => rail.products.length > 0);
  const hasNote = rails.some((rail) => rail.note);
  const showEmpty = !hasProducts && !hasNote && guide.match.kind !== "none";
  const products = rails.flatMap((rail) => rail.products);
  const title = pick(guide.h1, locale);
  const home = locale === "ar" ? "الرئيسية" : "Home";

  return (
    <Page>
      <script type="application/ld+json">
        {JSON.stringify(
          articleJsonLd({
            dateModified: GUIDE_LASTMOD,
            description: pick(guide.seoDescription, locale),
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
      <Container>
        <article className="grid gap-10">
          <header className="grid gap-3">
            <h1 className="text-3xl font-semibold sm:text-4xl md:text-5xl">
              {pick(guide.h1, locale)}
            </h1>
            {guide.intro.map((paragraph) => (
              <RichText key={pick(paragraph, locale)} text={pick(paragraph, locale)} />
            ))}
          </header>
          {guide.sections.map((section) => (
            <section className="grid gap-3" key={pick(section.heading, locale)}>
              <h2 className="text-2xl font-semibold">{pick(section.heading, locale)}</h2>
              {section.paragraphs.map((paragraph) => (
                <RichText key={pick(paragraph, locale)} text={pick(paragraph, locale)} />
              ))}
            </section>
          ))}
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
