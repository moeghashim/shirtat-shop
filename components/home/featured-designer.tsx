import { cn } from "cn";
import Image from "next/image";

import { DesignerAvatar } from "@/components/designers/avatar";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { designerCopy, FEATURED_DESIGNER_HANDLE } from "@/lib/designers";
import { getFeaturedDesigner } from "@/lib/designers/server";
import type { Locale } from "@/lib/i18n";
import { describeProductImage, localizeProductTitle } from "@/lib/i18n/product";
import { getLocale, getT } from "@/lib/i18n/server";

function textLanguage(text: string): "ar" | "en" {
  return /[\u0600-\u06FF]/.test(text) ? "ar" : "en";
}

function homePrice(amount: string, currencyCode: string, locale: Locale): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
    currency: currencyCode,
    style: "currency",
  }).format(Number(amount));
}

export async function FeaturedDesigner() {
  const [featured, t, locale] = await Promise.all([
    getFeaturedDesigner(FEATURED_DESIGNER_HANDLE),
    getT(),
    getLocale(),
  ]);
  if (!featured) return null;
  const { designer, products } = featured;
  const { bio, name } = designerCopy(designer, locale);
  return (
    <Container>
      <section
        aria-labelledby="featured-designer"
        className="grid gap-6 overflow-hidden rounded-3xl bg-muted/60 p-6 md:gap-8 md:p-12"
        data-slot="featured-designer"
      >
        <div className="flex items-center gap-4">
          <DesignerAvatar
            decorative
            initials={designer.initials}
            loading="lazy"
            name={name}
            size={80}
            url={designer.avatarUrl}
          />
          <div className="grid gap-1">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {t("Featured designer")}
            </p>
            <h2
              className="text-2xl font-semibold md:text-3xl"
              dir="auto"
              id="featured-designer"
              lang={textLanguage(name)}
            >
              <Link className="cursor-pointer" href={`/designers/${designer.handle}`}>
                {name}
              </Link>
            </h2>
          </div>
        </div>
        {bio ? (
          <p
            className="max-w-3xl whitespace-pre-line text-muted-foreground md:text-lg"
            dir="auto"
            lang={textLanguage(bio)}
          >
            {bio}
          </p>
        ) : null}
        <ul
          className={cn(
            "grid gap-3",
            products.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3",
          )}
        >
          {products.map((product) => {
            const title = localizeProductTitle(product.title, locale);
            return (
              <li key={product.handle}>
                <Link
                  className="group grid cursor-pointer gap-2"
                  href={`/products/${product.handle}`}
                >
                  <span className="relative block aspect-square overflow-hidden rounded-xl bg-background">
                    {product.image ? (
                      <Image
                        alt={describeProductImage({
                          altText: product.image.altText ?? "",
                          locale,
                          title: product.title,
                        })}
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        fill
                        loading="lazy"
                        sizes="100vw"
                        src={product.image.url}
                      />
                    ) : null}
                  </span>
                  <span className="line-clamp-2 text-sm font-medium" dir="auto">
                    {title}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {homePrice(product.price.amount, product.price.currencyCode, locale)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          className="inline-flex w-fit cursor-pointer rounded-full bg-foreground px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
          href={`/designers/${designer.handle}`}
        >
          {t("View designs")}
        </Link>
      </section>
    </Container>
  );
}
