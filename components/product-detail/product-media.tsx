"use client";

import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon, ZoomInIcon } from "lucide-react";
import Image from "next/image";
import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { AutoPlayVideo } from "@/components/ui/auto-play-video";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { useLocale, useT } from "@/lib/i18n/client";
import { describeProductImage } from "@/lib/i18n/product";
import type { ExternalVideo, Image as ImageType, Video } from "@/lib/media/types";
import {
  PRODUCT_DESKTOP_HERO_SIZES,
  PRODUCT_DESKTOP_THUMB_SIZES,
  PRODUCT_MOBILE_HERO_SIZES,
  PRODUCT_MOBILE_THUMB_SIZES,
  preloadProductHero,
  rememberProductImages,
  useProductSelection,
} from "@/lib/product/client";
import {
  clampGalleryIndex,
  galleryIndexAfterColorChange,
  galleryMediaKey,
  type GalleryMediaItem,
  type GalleryProduct,
  orderGalleryMedia,
  selectedGalleryColorKey,
  stepGalleryIndex,
} from "@/lib/product/gallery";
import type { SelectedOptions } from "@/lib/product/types";

import { Lightbox, LightboxTrigger, LightboxVideoTrigger, useLightbox } from "./lightbox";

const ProductImageContext = createContext<{ colors: Record<string, string>; title: string }>({
  colors: {},
  title: "",
});

function useImageCaption(image: ImageType): string {
  const locale = useLocale();
  const { colors, title } = useContext(ProductImageContext);
  return describeProductImage({
    altText: image.altText,
    color: colors[image.url],
    locale,
    title,
  });
}

const LCP_IMAGE_PROPS = { fetchPriority: "high", loading: "eager" } as const;
const LAZY_IMAGE_PROPS = { fetchPriority: "low", loading: "lazy" } as const;

function heroSizes(slot: "desktop" | "mobile"): string {
  return slot === "mobile" ? PRODUCT_MOBILE_HERO_SIZES : PRODUCT_DESKTOP_HERO_SIZES;
}

function thumbSizes(slot: "desktop" | "mobile"): string {
  return slot === "mobile" ? PRODUCT_MOBILE_THUMB_SIZES : PRODUCT_DESKTOP_THUMB_SIZES;
}

function preloadHero(image: ImageType, slot: "desktop" | "mobile") {
  preloadProductHero(image, slot, "high");
}

function isShopifyCdnUrl(url: string): boolean {
  try {
    return new URL(url).hostname === "cdn.shopify.com";
  } catch {
    return false;
  }
}

function isRtl(node: HTMLElement): boolean {
  return getComputedStyle(node).direction === "rtl";
}

// Normalise LTR and both RTL scrollLeft conventions to a 0-based slide index.
function slideIndexFromScroll(container: HTMLElement): number {
  const width = container.clientWidth;
  if (width === 0) return 0;
  const max = Math.max(0, container.scrollWidth - width);
  const raw = container.scrollLeft;
  const offset = !isRtl(container) ? raw : raw < 0 ? -raw : max - raw;
  return Math.round(offset / width);
}

function scrollToSlide(container: HTMLElement, index: number, behavior: ScrollBehavior) {
  const width = container.clientWidth;
  if (width === 0) return;
  const left = isRtl(container) ? -index * width : index * width;
  container.scrollTo({ behavior, left });
}

function SlideFrame({ active, children }: { active: boolean; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (active || near) return;
    const node = frame.current;
    if (!node || typeof IntersectionObserver !== "function") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "0px -48px 200px -48px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active, near]);
  return (
    <div ref={frame} className="absolute inset-0">
      {active || near ? children : null}
    </div>
  );
}

function MediaImage({
  item,
  title,
  idx,
  priority,
  slot,
  variant = "hero",
  className,
}: {
  item: Extract<GalleryMediaItem, { type: "image" }>;
  title: string;
  idx: number;
  priority: boolean;
  slot: "desktop" | "mobile";
  variant?: "hero" | "thumb";
  className?: string;
}) {
  const caption = useImageCaption(item.image);
  if (priority && variant === "hero") preloadHero(item.image, slot);
  return (
    <Image
      src={item.image.url}
      alt={caption || `${title} ${idx + 1}`}
      height={item.image.height}
      width={item.image.width}
      className={cn("absolute inset-0 size-full object-cover", className)}
      sizes={variant === "hero" && priority ? heroSizes(slot) : thumbSizes(slot)}
      {...(priority && variant === "hero" ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
      decoding={priority && variant === "hero" ? "sync" : "async"}
      draggable={false}
    />
  );
}

function MediaExternalVideo({
  className,
  item,
  priority,
  title,
}: {
  className?: string;
  item: Extract<GalleryMediaItem, { type: "externalVideo" }>;
  priority: boolean;
  title: string;
}) {
  const t = useT();
  const { alt, previewImage } = item.externalVideo;
  const label = alt || title;
  return (
    <LightboxVideoTrigger
      ariaLabel={t("Play video: {label}", { label })}
      video={item.externalVideo}
    >
      {previewImage ? (
        <Image
          alt={previewImage.altText || label}
          className={cn("absolute inset-0 size-full object-cover", className)}
          draggable={false}
          height={previewImage.height}
          sizes="100vw"
          src={previewImage.url}
          unoptimized={!isShopifyCdnUrl(previewImage.url)}
          width={previewImage.width}
          {...(priority ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
        />
      ) : (
        <ImagePlaceholder className="size-full" />
      )}
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-transform group-hover:scale-105">
          <PlayIcon className="size-5 translate-x-0.5 fill-current" />
        </span>
      </span>
    </LightboxVideoTrigger>
  );
}

function MediaVideo({
  item,
  priority,
  className,
}: {
  item: Extract<GalleryMediaItem, { type: "video" }>;
  priority: boolean;
  className?: string;
}) {
  const preview = item.video.previewImage;
  const caption = useImageCaption(
    preview ?? { altText: "", height: 0, url: item.video.url, width: 0 },
  );
  return (
    <AutoPlayVideo
      src={item.video.url}
      previewImage={
        preview
          ? {
              src: preview.url,
              alt: caption,
            }
          : null
      }
      previewImageFetchPriority={priority ? "high" : "auto"}
      previewImageLoading={priority ? "eager" : "lazy"}
      className={cn("h-full w-full scale-[1.04] object-cover", className)}
    />
  );
}

function ThumbPreview({
  item,
  slot,
  title,
  idx,
}: {
  idx: number;
  item: GalleryMediaItem;
  slot: "desktop" | "mobile";
  title: string;
}) {
  if (item.type === "image") {
    return (
      <MediaImage
        item={item}
        title={title}
        idx={idx}
        priority={false}
        slot={slot}
        variant="thumb"
      />
    );
  }
  if (item.type === "video") {
    const preview = item.video.previewImage;
    return preview ? (
      <MediaImage
        item={{ image: preview, type: "image" }}
        title={title}
        idx={idx}
        priority={false}
        slot={slot}
        variant="thumb"
      />
    ) : (
      <span className="absolute inset-0 bg-accent" />
    );
  }
  if (item.type === "externalVideo") {
    const preview = item.externalVideo.previewImage;
    return preview ? (
      <MediaImage
        item={{ image: preview, type: "image" }}
        title={title}
        idx={idx}
        priority={false}
        slot={slot}
        variant="thumb"
      />
    ) : (
      <span className="absolute inset-0 bg-accent" />
    );
  }
  return <ImagePlaceholder className="size-full" />;
}

function StageBody({
  idx,
  item,
  priority,
  slot,
  title,
}: {
  idx: number;
  item: GalleryMediaItem;
  priority: boolean;
  slot: "desktop" | "mobile";
  title: string;
}) {
  const caption = useImageCaption(
    item.type === "image" ? item.image : { altText: "", height: 0, url: "", width: 0 },
  );
  const open = useLightbox();
  const tap = useRef<{ x: number; y: number } | null>(null);
  if (item.type === "video") return <MediaVideo item={item} priority={priority} />;
  if (item.type === "externalVideo") {
    return <MediaExternalVideo item={item} priority={priority} title={title} />;
  }
  if (item.type === "placeholder") return <ImagePlaceholder className="size-full" />;
  const image = (
    <MediaImage
      item={item}
      title={title}
      idx={idx}
      priority={priority}
      slot={slot}
      variant="hero"
    />
  );
  return (
    <button
      type="button"
      className="relative h-full w-full cursor-zoom-in"
      onPointerDown={(event) => {
        tap.current = { x: event.clientX, y: event.clientY };
      }}
      onClick={(event) => {
        const start = tap.current;
        if (start) {
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (dx * dx + dy * dy > 100) return;
        }
        open?.({ image: { ...item.image, altText: caption }, type: "image" });
      }}
    >
      {image}
    </button>
  );
}

function GalleryCounter({ count, index }: { count: number; index: number }) {
  if (count <= 1) return null;
  return (
    <span
      data-slot="pdp-counter"
      dir="ltr"
      className="rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium tabular-nums text-foreground shadow-sm backdrop-blur-sm"
    >
      {index + 1} / {count}
    </span>
  );
}

function GalleryArrow({ direction, onClick }: { direction: "next" | "prev"; onClick: () => void }) {
  const t = useT();
  const prev = direction === "prev";
  return (
    <button
      type="button"
      aria-label={prev ? t("Previous image") : t("Next image")}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 z-10 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm hover:bg-background focus-visible:outline-2",
        prev ? "start-3" : "end-3",
      )}
    >
      {prev ? (
        <ChevronLeftIcon className="size-4 rtl:rotate-180" aria-hidden />
      ) : (
        <ChevronRightIcon className="size-4 rtl:rotate-180" aria-hidden />
      )}
    </button>
  );
}

function ThumbnailButton({
  active,
  idx,
  item,
  onSelect,
  slot,
  title,
}: {
  active: boolean;
  idx: number;
  item: GalleryMediaItem;
  onSelect: () => void;
  slot: "desktop" | "mobile";
  title: string;
}) {
  const t = useT();
  return (
    <button
      type="button"
      data-slot="pdp-thumb"
      data-active={active ? "true" : "false"}
      aria-label={t("Go to image {n}", { n: idx + 1 })}
      aria-current={active ? "true" : undefined}
      onClick={onSelect}
      className={cn(
        "relative shrink-0 cursor-pointer overflow-hidden rounded-lg bg-accent outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        slot === "desktop" ? "aspect-square w-full" : "size-16",
        active ? "ring-2 ring-foreground" : "ring-1 ring-border hover:ring-foreground/40",
      )}
    >
      <ThumbPreview item={item} slot={slot} title={title} idx={idx} />
      {item.type === "video" || item.type === "externalVideo" ? (
        <span className="absolute inset-0 flex items-center justify-center bg-black/20">
          <PlayIcon className="size-3.5 fill-current text-white" />
        </span>
      ) : null}
    </button>
  );
}

function DesktopGallery({
  index,
  items,
  onSelect,
  title,
}: {
  index: number;
  items: GalleryMediaItem[];
  onSelect: (index: number) => void;
  title: string;
}) {
  const t = useT();
  const count = items.length;
  const current = items[index] ?? items[0];
  const many = count > 1;
  const caption = useImageCaption(
    current?.type === "image" ? current.image : { altText: "", height: 0, url: "", width: 0 },
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!many) return;
    const rtl = event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl";
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onSelect(stepGalleryIndex(index, rtl ? 1 : -1, count));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      onSelect(stepGalleryIndex(index, rtl ? -1 : 1, count));
    }
  };

  if (!current) return null;

  return (
    <Lightbox label={title}>
      <div
        data-slot="pdp-gallery"
        className={cn("flex gap-3", many ? "items-stretch" : "justify-center")}
        onKeyDown={onKeyDown}
      >
        {many ? (
          <div className="flex w-18 shrink-0 flex-col gap-2 overflow-y-auto pe-0.5">
            {items.map((item, idx) => (
              <ThumbnailButton
                key={galleryMediaKey(item)}
                active={idx === index}
                idx={idx}
                item={item}
                onSelect={() => onSelect(idx)}
                slot="desktop"
                title={title}
              />
            ))}
          </div>
        ) : null}
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl aspect-square">
          <StageBody
            idx={index}
            item={current}
            priority={index === 0}
            slot="desktop"
            title={title}
          />
          {many ? (
            <>
              <GalleryArrow
                direction="prev"
                onClick={() => onSelect(stepGalleryIndex(index, -1, count))}
              />
              <GalleryArrow
                direction="next"
                onClick={() => onSelect(stepGalleryIndex(index, 1, count))}
              />
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-end justify-between">
                <GalleryCounter count={count} index={index} />
                {current.type === "image" ? (
                  <LightboxTrigger
                    className="pointer-events-auto flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm"
                    image={{ ...current.image, altText: caption }}
                  >
                    <ZoomInIcon className="size-4" aria-hidden />
                    <span className="sr-only">{t("Zoom image")}</span>
                  </LightboxTrigger>
                ) : (
                  <span />
                )}
              </div>
            </>
          ) : current.type === "image" ? (
            <div className="pointer-events-none absolute end-3 bottom-3 z-10">
              <LightboxTrigger
                className="pointer-events-auto flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur-sm"
                image={{ ...current.image, altText: caption }}
              >
                <ZoomInIcon className="size-4" aria-hidden />
                <span className="sr-only">{t("Zoom image")}</span>
              </LightboxTrigger>
            </div>
          ) : null}
        </div>
      </div>
    </Lightbox>
  );
}

function MobileGallery({
  index,
  items,
  onSelect,
  title,
}: {
  index: number;
  items: GalleryMediaItem[];
  onSelect: (index: number) => void;
  title: string;
}) {
  const count = items.length;
  const many = count > 1;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const ignoreScroll = useRef(false);

  useEffect(() => {
    if (!container) return;
    ignoreScroll.current = true;
    scrollToSlide(container, 0, "auto");
    const id = window.setTimeout(() => {
      ignoreScroll.current = false;
    }, 50);
    return () => window.clearTimeout(id);
  }, [container]);

  useEffect(() => {
    if (!container) return;
    if (slideIndexFromScroll(container) === index) return;
    ignoreScroll.current = true;
    scrollToSlide(container, index, "smooth");
    const id = window.setTimeout(() => {
      ignoreScroll.current = false;
    }, 350);
    return () => window.clearTimeout(id);
  }, [container, index]);

  useEffect(() => {
    if (!container) return;
    const sync = () => {
      if (ignoreScroll.current) return;
      onSelect(clampGalleryIndex(slideIndexFromScroll(container), count));
    };
    container.addEventListener("scroll", sync, { passive: true });
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(container);
    return () => {
      container.removeEventListener("scroll", sync);
      resizeObserver.disconnect();
    };
  }, [container, count, onSelect]);

  const goTo = (next: number) => {
    onSelect(next);
    if (container) scrollToSlide(container, next, "smooth");
  };

  return (
    <Lightbox label={title}>
      <div className="grid gap-3">
        <div
          ref={setContainer}
          data-slot="pdp-carousel"
          className="relative -mx-5 flex w-[calc(100%+2.5rem)] snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {items.map((item, idx) => {
            const priority = idx === 0;
            return (
              <div
                key={galleryMediaKey(item)}
                className="relative aspect-square w-full shrink-0 snap-start snap-always overflow-hidden"
              >
                <SlideFrame active={priority || idx === index}>
                  <StageBody
                    idx={idx}
                    item={item}
                    priority={priority}
                    slot="mobile"
                    title={title}
                  />
                </SlideFrame>
              </div>
            );
          })}
        </div>
        {many ? (
          <div className="flex items-center gap-3">
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-0.5">
              {items.map((item, idx) => (
                <ThumbnailButton
                  key={galleryMediaKey(item)}
                  active={idx === index}
                  idx={idx}
                  item={item}
                  onSelect={() => goTo(idx)}
                  slot="mobile"
                  title={title}
                />
              ))}
            </div>
            <GalleryCounter count={count} index={index} />
          </div>
        ) : items[0]?.type === "image" ? (
          <span className="sr-only">{title}</span>
        ) : null}
      </div>
    </Lightbox>
  );
}

export function ProductMedia({
  className,
  colors = {},
  externalVideos = [],
  featuredImage,
  images,
  options,
  serverSelected,
  title,
  videos,
}: {
  className?: string;
  colors?: Record<string, string>;
  externalVideos?: ExternalVideo[];
  featuredImage?: ImageType | null;
  images: ImageType[];
  options: GalleryProduct["options"];
  serverSelected: SelectedOptions;
  title: string;
  videos: Video[];
}) {
  const live = useProductSelection();
  const selected = live?.selected ?? serverSelected;
  const product = useMemo<GalleryProduct>(
    () => ({ featuredImage, images, options, title }),
    [featuredImage, images, options, title],
  );
  const items = useMemo(
    () => orderGalleryMedia({ externalVideos, product, selectedOptions: selected, videos }),
    [externalVideos, product, selected, videos],
  );
  const colorKey = selectedGalleryColorKey(options, selected);
  const leadKey = items[0] ? galleryMediaKey(items[0]) : "";
  const [index, setIndex] = useState(0);
  const [seenColor, setSeenColor] = useState(colorKey);
  const count = items.length;
  if (seenColor !== colorKey) {
    setSeenColor(colorKey);
    setIndex(galleryIndexAfterColorChange(index, count));
  }
  const activeIndex = clampGalleryIndex(index, count);

  useEffect(() => {
    rememberProductImages(images);
  }, [images]);

  useEffect(() => {
    const hero = items[0];
    if (leadKey && hero?.type === "image" && hero.image.width > 0 && hero.image.height > 0) {
      preloadProductHero(hero.image, "mobile", "high");
      preloadProductHero(hero.image, "desktop", "high");
    }
  }, [leadKey, items]);

  const select = useCallback((next: number) => setIndex(clampGalleryIndex(next, count)), [count]);

  return (
    <ProductImageContext.Provider value={{ colors, title }}>
      <div className={className}>
        <div className="lg:hidden">
          <MobileGallery
            key={colorKey}
            index={activeIndex}
            items={items}
            onSelect={select}
            title={title}
          />
        </div>
        <div className="hidden lg:block">
          <DesktopGallery index={activeIndex} items={items} onSelect={select} title={title} />
        </div>
      </div>
    </ProductImageContext.Provider>
  );
}
