"use client";

import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useT } from "@/lib/i18n/client";

import { fontFamily } from "./fonts";

export function FitText({
  fontKey,
  ink,
  text,
  vertical,
}: {
  fontKey: Parameters<typeof fontFamily>[0];
  ink: string;
  text: string;
  vertical: boolean;
}) {
  const t = useT();
  const boxRef = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(40);
  const shown = text || t("Your sentence");
  const content = useMemo(
    () => (vertical ? shown.split(" ").filter(Boolean).join("\n") : shown),
    [shown, vertical],
  );
  const family = text ? fontFamily(fontKey) : "";

  useLayoutEffect(() => {
    const box = boxRef.current;
    const span = spanRef.current;
    if (!box || !span || !content) return;
    if (family) span.style.fontFamily = family;
    const range = document.createRange();
    range.selectNodeContents(span);
    let seenW = -1;
    let seenH = -1;
    const fit = (force: boolean) => {
      const maxH = box.clientHeight;
      const maxW = box.clientWidth;
      // A preview hidden at this screen size has nothing to fit.
      if (!maxH || !maxW) return;
      // A box that moves by a pixel or less is the same box, so sub-pixel rounding can never retrigger a fit.
      if (!force && Math.abs(maxW - seenW) <= 1 && Math.abs(maxH - seenH) <= 1) return;
      seenW = maxW;
      seenH = maxH;
      let lo = 8;
      let hi = Math.max(8, maxH * 0.8);
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        span.style.fontSize = `${mid}px`;
        // The text range reports glyph extents on both sides; scrollWidth misses overflow on the start edge of RTL text.
        const extent = range.getBoundingClientRect();
        if (extent.height <= maxH + 0.5 && extent.width <= maxW + 0.5) lo = mid;
        else hi = mid;
      }
      span.style.fontSize = `${lo}px`;
      setSize(Math.floor(lo));
    };
    fit(true);
    const ro = new ResizeObserver(() => fit(false));
    ro.observe(box);
    const onFonts = () => fit(true);
    document.fonts?.addEventListener("loadingdone", onFonts);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", onFonts);
    };
  }, [content, family]);

  const style: CSSProperties = {
    color: ink,
    display: "block",
    // The empty placeholder stays in the site font so the design fonts load only once there is text to draw.
    fontFamily: family || undefined,
    fontSize: size,
    lineHeight: 1.35,
    opacity: text ? 1 : 0.35,
    overflowWrap: "normal",
    textAlign: "center",
    unicodeBidi: "plaintext",
    whiteSpace: "pre-line",
    width: "100%",
  };
  return (
    <div ref={boxRef} className="grid size-full grid-cols-[minmax(0,1fr)] place-items-center">
      <span ref={spanRef} dir="auto" style={style}>
        {content}
      </span>
    </div>
  );
}
