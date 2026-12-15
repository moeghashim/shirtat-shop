"use client";

import { cn } from "cn";
import { PlayIcon } from "lucide-react";
import Image from "next/image";
import {
  createContext,
  type ReactNode,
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
  type ColorGalleryProduct,
  getColorImagesOrdered,
  getSelectedColorImage,
} from "@/lib/product";
import {
  PRODUCT_DESKTOP_HERO_SIZES,
  PRODUCT_DESKTOP_THUMB_SIZES,
  PRODUCT_MOBILE_HERO_SIZES,
  preloadProductHero,
  rememberProductImages,
  useProductSelection,
} from "@/lib/product/client";
import type { SelectedOptions } from "@/lib/product/types";

import { Lightbox, LightboxTrigger, LightboxVideoTrigger } from "./lightbox";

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

type MediaItem =
  | { externalVideo: ExternalVideo; type: "externalVideo" }
  | { image: ImageType; type: "image" }
  | { type: "placeholder" }
  | { type: "video"; video: Video };

function mediaKey(item: MediaItem) {
  if (item.type === "externalVideo") return item.externalVideo.id;
  if (item.type === "image") return item.image.url;
  if (item.type === "video") return item.video.url;
  return "placeholder";
}

// The hidden breakpoint's copy uses a 32px slot so it does not download a second hero.

const LCP_IMAGE_PROPS = { fetchPriority: "high", loading: "eager" } as const;

const LAZY_IMAGE_PROPS = { fetchPriority: "low", loading: "lazy" } as const;

function heroSizes(slot: "desktop" | "mobile"): string {
  return slot === "mobile" ? PRODUCT_MOBILE_HERO_SIZES : PRODUCT_DESKTOP_HERO_SIZES;
}

function thumbSizes(slot: "desktop" | "mobile"): string {
  return slot === "mobile" ? PRODUCT_MOBILE_HERO_SIZES : PRODUCT_DESKTOP_THUMB_SIZES;
}

function preloadHero(image: ImageType, slot: "desktop" | "mobile") {
  preloadProductHero(image, slot, "high");
}

// Off-screen carousel slides stay out of the document until they meet the viewport.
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
      // Downward only, and inset on the sides so the next full-bleed slide is not "near".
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
  className,
}: {
  item: Extract<MediaItem, { type: "image" }>;
  title: string;
  idx: number;
  priority: boolean;
  slot: "desktop" | "mobile";
  className?: string;
}) {
  const caption = useImageCaption(item.image);
  if (priority) preloadHero(item.image, slot);
  return (
    <Image
      src={item.image.url}
      alt={caption || `${title} ${idx + 1}`}
      height={item.image.height}
      width={item.image.width}
      className={cn("absolute inset-0 size-full object-cover", className)}
      sizes={priority ? heroSizes(slot) : thumbSizes(slot)}
      {...(priority ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
      decoding={priority ? "sync" : "async"}
      draggable={false}
    />
  );
}

function isShopifyCdnUrl(url: string): boolean {
  try {
    return new URL(url).hostname === "cdn.shopify.com";
  } catch {
    return false;
  }
}

function MediaExternalVideo({
  className,
  item,
  priority,
  title,
}: {
  className?: string;
  item: Extract<MediaItem, { type: "externalVideo" }>;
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
  item: Extract<MediaItem, { type: "video" }>;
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

function Carousel({
  mediaItems,
  title,
  hasColorSlot,
  children,
}: {
  mediaItems: MediaItem[];
  title: string;
  hasColorSlot: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [itemCount, setItemCount] = useState(mediaItems.length);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const scrollToImage = (index: number) => {
    if (!container) return;
    container.scrollTo({
      left: index * container.offsetWidth,
      behavior: "smooth",
    });
    setSelectedIndex(index);
  };
  useEffect(() => {
    if (!container) return;

    // Variant/video items arrive via slot children, so count the rendered DOM, not just mediaItems.
    const sync = () => {
      const width = container.offsetWidth;
      if (width === 0) return;
      const total = Math.max(1, container.children.length);
      setItemCount(total);
      setSelectedIndex(Math.min(Math.max(0, Math.round(container.scrollLeft / width)), total - 1));
    };

    // New media set: snap back to the first slide before observers take over.
    container.scrollTo({ left: 0 });
    sync();

    // The colour slot is the first slide; when the colour changes, jump back to it.
    let firstSrc = container.querySelector("img")?.getAttribute("src");
    const onMutate = () => {
      const src = container.querySelector("img")?.getAttribute("src");
      if (src && src !== firstSrc) {
        firstSrc = src;
        container.scrollTo({ left: 0, behavior: "smooth" });
      }
      sync();
    };

    container.addEventListener("scroll", sync, { passive: true });
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(container);
    const mutationObserver = new MutationObserver(onMutate);
    mutationObserver.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"],
    });

    return () => {
      container.removeEventListener("scroll", sync);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [container]);
  return (
    <div className="grid gap-5">
      <div
        ref={setContainer}
        data-slot="pdp-carousel"
        className="relative overflow-x-auto flex snap-x snap-mandatory overscroll-x-contain scrollbar-hide -mx-5 w-[calc(100%+2.5rem)]"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {children}
        {mediaItems.map((item, idx) => {
          const priority = !hasColorSlot && idx === 0;
          return (
            <div
              key={mediaKey(item)}
              className="relative shrink-0 w-full snap-start snap-always overflow-hidden aspect-square"
            >
              <SlideFrame active={priority}>
                <MediaBody item={item} title={title} idx={idx} priority={priority} slot="mobile" />
              </SlideFrame>
            </div>
          );
        })}
      </div>

      {/* Dot indicators – reserve space but hide when there's only one image */}
      <div className={cn("flex justify-center", itemCount <= 1 && "invisible")}>
        {Array.from({ length: itemCount }, (_, idx) => (
          <button
            type="button"
            key={idx}
            onClick={() => scrollToImage(idx)}
            className="group flex h-6 min-w-6 items-center justify-center px-1"
            aria-label={t("Go to image {n}", { n: idx + 1 })}
          >
            <span
              className={cn(
                "h-1.5 rounded-full transition-all",
                idx === selectedIndex
                  ? "bg-foreground w-8"
                  : "bg-muted-foreground/30 w-1.5 group-hover:bg-muted-foreground/50",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function GridItem({
  item,
  title,
  idx,
  priority,
}: {
  item: MediaItem;
  title: string;
  idx: number;
  priority: boolean;
}) {
  return (
    <div className="relative w-full overflow-hidden aspect-square">
      <SlideFrame active={priority}>
        <MediaBody item={item} title={title} idx={idx} priority={priority} slot="desktop" />
      </SlideFrame>
    </div>
  );
}

function Grid({
  mediaItems,
  title,
  hasColorSlot,
  interactive = true,
  children,
}: {
  mediaItems: MediaItem[];
  title: string;
  hasColorSlot: boolean;
  interactive?: boolean;
  children?: ReactNode;
}) {
  const grid = (
    // Main image spans the full width; the rest sit below as a thumbnail strip.
    <div className="grid grid-cols-4 gap-2.5 [&>*:first-child]:col-span-4 [&>*:not(:first-child)]:rounded-lg [&>*:first-child]:rounded-xl">
      {children}
      {mediaItems.map((item, idx) => (
        <GridItem
          key={mediaKey(item)}
          item={item}
          title={title}
          idx={idx}
          priority={!hasColorSlot && idx === 0}
        />
      ))}
    </div>
  );

  return interactive ? <Lightbox label={title}>{grid}</Lightbox> : grid;
}

function MediaBody({
  idx,
  item,
  priority,
  slot,
  title,
}: {
  idx: number;
  item: MediaItem;
  priority: boolean;
  slot: "desktop" | "mobile";
  title: string;
}) {
  if (item.type === "video") return <MediaVideo item={item} priority={priority} />;
  if (item.type === "externalVideo") {
    return <MediaExternalVideo item={item} priority={priority} title={title} />;
  }
  if (item.type === "placeholder") return <ImagePlaceholder className="size-full" />;
  if (slot === "desktop") {
    return (
      <CaptionedLightbox item={item} title={title} idx={idx} priority={priority} slot={slot} />
    );
  }
  return <MediaImage item={item} title={title} idx={idx} priority={priority} slot={slot} />;
}

function CaptionedLightbox({
  idx,
  item,
  priority,
  slot,
  title,
}: {
  idx: number;
  item: Extract<MediaItem, { type: "image" }>;
  priority: boolean;
  slot: "desktop" | "mobile";
  title: string;
}) {
  const caption = useImageCaption(item.image);
  return (
    <LightboxTrigger image={{ ...item.image, altText: caption }}>
      <MediaImage item={item} title={title} idx={idx} priority={priority} slot={slot} />
    </LightboxTrigger>
  );
}

export function ColorImageGrid({ images, title }: { images: ImageType[]; title: string }) {
  return images.map((image, idx) => (
    <GridItem
      key={image.url}
      item={{ type: "image", image }}
      title={title}
      idx={idx}
      priority={idx === 0}
    />
  ));
}

function CaptionedCarouselImage({ idx, image }: { idx: number; image: ImageType }) {
  const caption = useImageCaption(image);
  const active = idx === 0;
  if (active) preloadHero(image, "mobile");
  return (
    <SlideFrame active={active}>
      <Image
        src={image.url}
        alt={caption}
        height={image.height}
        width={image.width}
        className="absolute inset-0 size-full object-cover"
        sizes={PRODUCT_MOBILE_HERO_SIZES}
        {...(active ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
        decoding={active ? "sync" : "async"}
        draggable={false}
      />
    </SlideFrame>
  );
}

export function SelectedColorImages({
  presentation,
  product,
  serverSelected,
}: {
  presentation: "carousel" | "grid";
  product: ColorGalleryProduct;
  serverSelected: SelectedOptions;
}) {
  const live = useProductSelection();
  const selected = live?.selected ?? serverSelected;
  const ordered = useMemo(() => getColorImagesOrdered(product, selected), [product, selected]);

  useEffect(() => {
    rememberProductImages(product.images);
    const current = ordered[0];
    const serverHero = getSelectedColorImage(product, serverSelected)?.url;
    if (current && current.url !== serverHero && current.width > 0 && current.height > 0) {
      preloadProductHero(current, "mobile", "high");
      preloadProductHero(current, "desktop", "high");
    }
  }, [ordered, product, serverSelected]);

  if (ordered.length === 0) return null;
  return presentation === "grid" ? (
    <ColorImageGrid images={ordered} title={product.title} />
  ) : (
    <ColorImageCarouselItems images={ordered} title={product.title} />
  );
}

export function ColorImageCarouselItems({ images }: { images: ImageType[]; title: string }) {
  return images.map((image, idx) => (
    <div
      key={image.url}
      className="relative shrink-0 w-full snap-start snap-always overflow-hidden aspect-square"
    >
      <CaptionedCarouselImage image={image} idx={idx} />
    </div>
  ));
}

export function ProductMedia({
  colors = {},
  otherImages,
  videos,
  title,
  className,
  desktopSlot,
  externalVideos = [],
  mobileSlot,
}: {
  colors?: Record<string, string>;
  otherImages: ImageType[];
  videos: Video[];
  title: string;
  className?: string;
  desktopSlot?: ReactNode;
  externalVideos?: ExternalVideo[];
  mobileSlot?: ReactNode;
}) {
  const sharedMediaItems: MediaItem[] = [
    ...videos.map((video): MediaItem => ({ type: "video", video })),
    ...otherImages.map((image): MediaItem => ({ image, type: "image" })),
    ...externalVideos.map((externalVideo): MediaItem => ({ externalVideo, type: "externalVideo" })),
  ];

  const hasColorSlot = !!mobileSlot || !!desktopSlot;
  const isEmpty = sharedMediaItems.length === 0 && !hasColorSlot;
  const mediaItems: MediaItem[] = isEmpty ? [{ type: "placeholder" }] : sharedMediaItems;

  return (
    <ProductImageContext.Provider value={{ colors, title }}>
      <div className={className}>
        <div className="lg:hidden">
          <Lightbox label={title}>
            <Carousel
              key={mediaItems.map(mediaKey).join(",")}
              mediaItems={mediaItems}
              title={title}
              hasColorSlot={hasColorSlot}
            >
              {mobileSlot}
            </Carousel>
          </Lightbox>
        </div>
        <div className="hidden lg:block">
          <Grid
            mediaItems={mediaItems}
            title={title}
            hasColorSlot={hasColorSlot}
            interactive={!isEmpty}
          >
            {desktopSlot}
          </Grid>
        </div>
      </div>
    </ProductImageContext.Provider>
  );
}
