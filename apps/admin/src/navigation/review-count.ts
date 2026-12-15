export function reviewCountLabel(count: number, locale: "ar" | "en" = "en"): string {
  if (locale === "ar") {
    return count === 1 ? "تصميم واحد بانتظار المراجعة" : `${count} تصاميم بانتظار المراجعة`;
  }
  return count === 1 ? "1 design waiting for review" : `${count} designs waiting for review`;
}
