import { type FontKey, fontRegistry } from "./registry";

export function ensureFontLoaded(fontKey: FontKey): void {
  if (typeof document === "undefined") return;
  const font = fontRegistry[fontKey];
  const id = `app-font-stylesheet-${fontKey}`;
  if (document.getElementById(id)) return;
  if (document.querySelector(`link[rel="stylesheet"][href="${font.stylesheet}"]`)) return;

  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = font.stylesheet;
  document.head.appendChild(link);
}

export function applyFont(fontKey: FontKey): void {
  ensureFontLoaded(fontKey);
  const font = fontRegistry[fontKey];
  const root = document.documentElement;
  const family = `"${font.family}", "El Messiri", ${font.fallback}`;

  root.setAttribute("data-font", fontKey);
  root.style.setProperty("--app-font-sans", family);
  root.style.setProperty(
    "--app-font-variation-settings",
    "variationSettings" in font ? font.variationSettings : "normal",
  );
}
