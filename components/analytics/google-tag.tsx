"use client";

import { useEffect } from "react";

import {
  browserAdClicksAllowed,
  GA_MEASUREMENT_ID,
  GOOGLE_TAG_SCRIPT_ID,
  googleTagScriptSrc,
  landingHasAdClick,
} from "@/lib/analytics";

const EVENTS = ["keydown", "pointerdown", "scroll", "touchstart"] as const;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

// Loads immediately when the landing URL has a click id so the conversion linker can set _gcl_* cookies; otherwise waits for interaction or a few idle seconds.
export function GoogleTag() {
  useEffect(() => {
    if (document.getElementById(GOOGLE_TAG_SCRIPT_ID)) return;
    let done = false;
    let timer = 0;
    const load = () => {
      if (done || document.getElementById(GOOGLE_TAG_SCRIPT_ID)) return;
      done = true;
      window.clearTimeout(timer);
      for (const name of EVENTS) window.removeEventListener(name, load);
      installGoogleTag();
    };
    if (landingHasAdClick(window.location.search) && browserAdClicksAllowed()) {
      load();
      return () => {
        done = true;
      };
    }
    for (const name of EVENTS) window.addEventListener(name, load, { once: true, passive: true });
    const arm = () => {
      timer = window.setTimeout(load, 4000);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      done = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", arm);
      for (const name of EVENTS) window.removeEventListener(name, load);
    };
  }, []);
  return null;
}

function installGoogleTag() {
  if (document.getElementById(GOOGLE_TAG_SCRIPT_ID)) return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag(..._args: unknown[]) {
      // biome-ignore lint: arguments object required
      window.dataLayer?.push(arguments);
    };
  }
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID);
  const script = document.createElement("script");
  script.async = true;
  script.id = GOOGLE_TAG_SCRIPT_ID;
  script.src = googleTagScriptSrc();
  document.head.appendChild(script);
}
