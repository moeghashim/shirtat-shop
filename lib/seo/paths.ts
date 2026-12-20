// Relative so the admin app (which maps @/ to its own src) can import this file too.
import { GUIDE_PATHS } from "../guides/copy";
import { PRINT_METHOD_PATHS } from "../print-methods/paths";

/** English and Arabic, the same pair `lib/i18n` publishes. */
export const SITEMAP_LOCALES = ["en", "ar"] as const;

export const SITEMAP_STATIC_PATHS = [
  "/",
  "/collections",
  "/collections/all",
  "/collections/egyptian",
  "/creators",
  "/design",
  "/designers",
  "/making-of",
  ...PRINT_METHOD_PATHS,
  "/roadmap",
  "/sales",
  ...GUIDE_PATHS,
] as const;

export const GUIDE_LASTMOD = "2026-12-20";
export const GUIDE_PUBLISHED = "2026-11-10";
export const GUIDE_UPDATED_LABEL = {
  ar: "آخر تحديث: 20 ديسمبر 2026",
  en: "Updated 20 Dec 2026",
} as const;
