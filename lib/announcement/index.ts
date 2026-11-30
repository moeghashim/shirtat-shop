/** Midnight Pacific on Black Friday through 11:59 PM Pacific on Cyber Monday. End is exclusive. */
export const SALE_ANNOUNCEMENT_START = "2026-11-27T08:00:00Z";
export const SALE_ANNOUNCEMENT_END = "2026-12-01T07:59:00Z";

export const SALE_ANNOUNCEMENT_START_MS = Date.parse(SALE_ANNOUNCEMENT_START);
export const SALE_ANNOUNCEMENT_END_MS = Date.parse(SALE_ANNOUNCEMENT_END);

export const SALE_ANNOUNCEMENT_ATTRIBUTE = "data-sale-announcement";

/** English source string. Arabic lives in the message catalog under the same key. */
export const SALE_ANNOUNCEMENT_LABEL =
  "Black Friday / Cyber Monday. 15% off everything. Applied at checkout, no code needed. Ends tonight.";

export function isSaleAnnouncementVisible(now: number): boolean {
  return now >= SALE_ANNOUNCEMENT_START_MS && now < SALE_ANNOUNCEMENT_END_MS;
}

/** Runs from the initial HTML before paint, so a cached page hides the bar after the end. */
export function saleAnnouncementBootScript(): string {
  return `(function(){var start=${SALE_ANNOUNCEMENT_START_MS};var end=${SALE_ANNOUNCEMENT_END_MS};function sync(){var now=Date.now();if(now<start||now>=end){document.documentElement.setAttribute("${SALE_ANNOUNCEMENT_ATTRIBUTE}","off")}}sync();var left=end-Date.now();if(left>0)setTimeout(sync,left)})();`;
}
