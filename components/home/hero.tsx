import { cn } from "cn";
import Image from "next/image";
import { Suspense } from "react";
import { preload } from "react-dom";

import { Link } from "@/components/ui/link";
import { commerceLocale, formatLocale, type Locale } from "@/lib/i18n";
import { getCommerceCountry, getLocale } from "@/lib/i18n/server";
import type { Image as MediaImage } from "@/lib/media/types";
import { formatPrice } from "@/lib/money";
import { getProduct } from "@/lib/product/server";

const YA_KULLA_TEE = "ya-kulla-t-shirt";
const MOBILE_MEDIA = "(max-width: 699px)";
const DESKTOP_MEDIA = "(min-width: 700px)";
const MOBILE_PHOTO = "hero-b-1-black-door-4x5";
const MOBILE_WIDTHS = [800, 1200] as const;
const DESKTOP_WIDTHS = [1200, 2400] as const;

const COPY = {
  ar: {
    alt: "شاب بنظارة شمسية يرتدي تيشيرت «يا كلّ كلّي» الكوفي الأسود، واقف في مدخل.",
    arrivals: "وصل حديثًا",
    badge: "الأكثر مبيعًا",
    credit: "تصميم نهاد تيسير",
    cta: "تسوّق الأكثر مبيعًا",
    eyebrow: "الأكثر مبيعًا · تصميم نهاد تيسير",
    heading: "قُلها بالعربي.",
    sub: "عباراتٌ من يومنا وأبياتٌ من تراثنا، بريشة مصممين عرب، نطبعها لك عند الطلب.",
    thumbAlt: "تيشيرت «يا كلّ كلّي» الكوفي الأسود",
    title: "تيشيرت «يا كلّ كلّي» الكوفي",
  },
  en: {
    alt: "A young man in sunglasses wearing the black Ya Kulla Kufic t-shirt, standing in a doorway.",
    arrivals: "New arrivals",
    badge: "Best seller",
    credit: "by Nihad Taisir",
    cta: "Shop best sellers",
    eyebrow: "Best seller · Designed by Nihad Taisir",
    heading: "Say it in Arabic.",
    sub: "Everyday phrases and classic verses, drawn by Arab designers and printed for you on demand.",
    thumbAlt: "Black Ya Kulla Kufic t-shirt",
    title: "Ya Kulla Kufic tee",
  },
} as const;

function photoSet(name: string, widths: readonly number[], ext: string): string {
  return widths.map((width) => `/hero/${name}-${width}w.${ext} ${width}w`).join(", ");
}

function preloadPhoto(name: string, widths: readonly number[], media: string): void {
  preload(`/hero/${name}-${widths[0]}w.avif`, {
    as: "image",
    fetchPriority: "high",
    imageSizes: "100vw",
    imageSrcSet: photoSet(name, widths, "avif"),
    media,
    type: "image/avif",
  });
}

function HeroPhoto({ alt, desktop }: { alt: string; desktop: string }) {
  preloadPhoto(MOBILE_PHOTO, MOBILE_WIDTHS, MOBILE_MEDIA);
  preloadPhoto(desktop, DESKTOP_WIDTHS, DESKTOP_MEDIA);
  return (
    <picture>
      <source
        media={MOBILE_MEDIA}
        sizes="100vw"
        srcSet={photoSet(MOBILE_PHOTO, MOBILE_WIDTHS, "avif")}
        type="image/avif"
      />
      <source
        media={MOBILE_MEDIA}
        sizes="100vw"
        srcSet={photoSet(MOBILE_PHOTO, MOBILE_WIDTHS, "webp")}
        type="image/webp"
      />
      <source
        media={MOBILE_MEDIA}
        sizes="100vw"
        srcSet={photoSet(MOBILE_PHOTO, MOBILE_WIDTHS, "jpg")}
        type="image/jpeg"
      />
      <source
        media={DESKTOP_MEDIA}
        sizes="100vw"
        srcSet={photoSet(desktop, DESKTOP_WIDTHS, "avif")}
        type="image/avif"
      />
      <source
        media={DESKTOP_MEDIA}
        sizes="100vw"
        srcSet={photoSet(desktop, DESKTOP_WIDTHS, "webp")}
        type="image/webp"
      />
      <source
        media={DESKTOP_MEDIA}
        sizes="100vw"
        srcSet={photoSet(desktop, DESKTOP_WIDTHS, "jpg")}
        type="image/jpeg"
      />
      <Image
        alt={alt}
        className="block aspect-4/5 h-auto w-full object-cover object-[50%_40%] min-[700px]:absolute min-[700px]:inset-0 min-[700px]:aspect-auto min-[700px]:h-full"
        fetchPriority="high"
        height={1350}
        loading="eager"
        sizes="100vw"
        src={`/hero/${desktop}-2400w.jpg`}
        unoptimized
        width={2400}
      />
    </picture>
  );
}

function storefrontConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN &&
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN,
  );
}

function yaKullaImage(images: MediaImage[], featured: MediaImage | null): MediaImage | null {
  return images.find((image) => /black-front/i.test(image.url)) ?? featured;
}

async function yaKullaCard(locale: Locale): Promise<{
  image: MediaImage | null;
  price: string | null;
}> {
  if (!storefrontConfigured()) return { image: null, price: null };
  const country = await getCommerceCountry();
  const product = await getProduct({
    handle: YA_KULLA_TEE,
    locale: commerceLocale(locale, country),
  });
  if (!product) return { image: null, price: null };
  return {
    image: yaKullaImage(product.images, product.featuredImage),
    price: formatPrice(product.price, formatLocale(locale)),
  };
}

function HeroCard({
  image,
  locale,
  price,
}: {
  image: MediaImage | null;
  locale: Locale;
  price: string | null;
}) {
  const copy = COPY[locale];
  return (
    <Link
      className="absolute end-3.5 bottom-4 z-20 flex max-w-[calc(100%-1.75rem)] items-center gap-3 rounded-xl bg-white py-2.5 ps-2.5 pe-[18px] shadow-[0_10px_30px_rgba(0,0,0,0.18)] min-[700px]:bottom-[34px] min-[700px]:end-[7%] min-[700px]:max-w-xs"
      href={`/products/${YA_KULLA_TEE}`}
    >
      {image ? (
        <Image
          alt={copy.thumbAlt}
          className="size-[58px] shrink-0 rounded-lg object-cover object-top"
          fetchPriority="low"
          height={image.height > 0 ? image.height : 800}
          loading="lazy"
          sizes="58px"
          src={image.url}
          width={image.width > 0 ? image.width : 800}
        />
      ) : (
        <span aria-hidden className="size-[58px] shrink-0 rounded-lg bg-[#ece4d6]" />
      )}
      <span className="min-w-0">
        <span className="mb-1 inline-block rounded-full bg-[#936a2a] px-2 py-px text-[11px] leading-4 font-semibold text-white">
          {copy.badge}
        </span>
        <span className="block text-sm leading-snug font-semibold text-[#121627]">
          {copy.title}
        </span>
        <span className="block min-h-5 text-[13px] leading-snug text-muted-foreground">
          {price ? `${copy.credit} · ${price}` : copy.credit}
        </span>
      </span>
    </Link>
  );
}

async function YaKullaCardSlot({ locale }: { locale: Locale }) {
  const card = await yaKullaCard(locale);
  return <HeroCard image={card.image} locale={locale} price={card.price} />;
}

export async function Hero() {
  const locale = await getLocale();
  const ar = locale === "ar";
  const copy = COPY[locale];
  const desktop = ar ? "hero-b-1-black-door-rtl-16x9" : "hero-b-1-black-door-16x9";
  return (
    <section
      aria-labelledby="home-hero-heading"
      className="relative overflow-hidden bg-[#d9c7a8] max-[699px]:bg-[#ece4d6] min-[700px]:h-[680px]"
    >
      <div className="relative min-[700px]:absolute min-[700px]:inset-0">
        <HeroPhoto alt={copy.alt} desktop={desktop} />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden min-[700px]:block ltr:bg-[linear-gradient(90deg,rgb(240_232_218/0.78)_0%,rgb(240_232_218/0.45)_32%,rgb(240_232_218/0)_52%)] rtl:bg-[linear-gradient(270deg,rgb(240_232_218/0.78)_0%,rgb(240_232_218/0.45)_32%,rgb(240_232_218/0)_52%)]"
        />
        <Suspense fallback={<HeroCard image={null} locale={locale} price={null} />}>
          <YaKullaCardSlot locale={locale} />
        </Suspense>
      </div>
      <div className="relative z-10 px-[22px] pt-6 pb-7 min-[700px]:absolute min-[700px]:top-1/2 min-[700px]:start-10 min-[700px]:max-w-[min(520px,46%)] min-[700px]:-translate-y-1/2 min-[700px]:px-0 min-[700px]:py-0 min-[1280px]:start-20">
        <p
          className={cn(
            "mb-3 text-xs font-semibold tracking-[0.2em] text-[#6a4c20] uppercase min-[700px]:mb-5",
            ar && "text-base tracking-normal normal-case",
          )}
        >
          {copy.eyebrow}
        </p>
        <h1
          className={cn(
            "text-[50px] leading-none font-semibold tracking-[-0.04em] text-[#121627] min-[700px]:text-[92px]",
            ar && "text-[56px] leading-[1.15] font-bold tracking-normal min-[700px]:text-[100px]",
          )}
          id="home-hero-heading"
        >
          {copy.heading}
        </h1>
        <p className="mt-3 mb-5 max-w-[460px] text-base leading-normal text-[#2f2b25] min-[700px]:mt-5 min-[700px]:mb-[30px] min-[700px]:text-[19px]">
          {copy.sub}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full bg-[#121627] px-5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#121627]/90 focus-visible:ring-2 focus-visible:ring-[#121627]/40 focus-visible:outline-none min-[700px]:flex-none min-[700px]:px-6"
            href="/collections/all?sort_by=best-selling"
          >
            {copy.cta}
          </Link>
          <Link
            className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-full border border-[#121627]/80 bg-transparent px-5 text-center text-sm font-semibold text-[#121627] transition-colors hover:bg-[#121627]/5 focus-visible:ring-2 focus-visible:ring-[#121627]/40 focus-visible:outline-none min-[700px]:flex-none min-[700px]:px-6"
            href="/collections/all"
          >
            {copy.arrivals}
          </Link>
        </div>
      </div>
    </section>
  );
}
