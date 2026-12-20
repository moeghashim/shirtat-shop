/** Seasonal Ramadan & Eid 2027 bar: from 20 Dec 2026 through end of Eid week (Pacific). End is exclusive. */
export const SALE_ANNOUNCEMENT_START = "2026-12-20T08:00:00Z";
export const SALE_ANNOUNCEMENT_END = "2027-03-15T07:00:00Z";

export const SALE_ANNOUNCEMENT_START_MS = Date.parse(SALE_ANNOUNCEMENT_START);
export const SALE_ANNOUNCEMENT_END_MS = Date.parse(SALE_ANNOUNCEMENT_END);

export const SALE_ANNOUNCEMENT_ATTRIBUTE = "data-sale-announcement";

/** English source string. Arabic lives in the message catalog under the same key. */
export const SALE_ANNOUNCEMENT_LABEL =
  "Ramadan & Eid 2027 gifts in Arabic calligraphy. Shop the gift guide.";

export const SALE_ANNOUNCEMENT_HREF = "/ramadan-eid-gifts";

export function isSaleAnnouncementVisible(now: number): boolean {
  return now >= SALE_ANNOUNCEMENT_START_MS && now < SALE_ANNOUNCEMENT_END_MS;
}

/** Runs from the initial HTML before paint, so a cached page hides the bar after the end. */
export function saleAnnouncementBootScript(): string {
  return `(function(){var start=${SALE_ANNOUNCEMENT_START_MS};var end=${SALE_ANNOUNCEMENT_END_MS};function sync(){var now=Date.now();if(now<start||now>=end){document.documentElement.setAttribute("${SALE_ANNOUNCEMENT_ATTRIBUTE}","off")}}sync();var left=end-Date.now();if(left>0)setTimeout(sync,left)})();`;
}
