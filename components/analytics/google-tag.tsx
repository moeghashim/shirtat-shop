import { GOOGLE_TAG_SCRIPT_ID, googleTagConfigScript, googleTagScriptSrc } from "@/lib/analytics";

// Async gtag.js in the initial HTML so detection sees GA4 and Ads on page load. Low priority stays off the LCP image.
export function GoogleTag() {
  return (
    <>
      <script id={GOOGLE_TAG_SCRIPT_ID} async src={googleTagScriptSrc()} fetchPriority="low" />
      <script
        id="shirtat-google-tag-config"
        // oxlint-disable-next-line react/no-danger -- Static first-party Google tag config, not merchant HTML.
        dangerouslySetInnerHTML={{ __html: googleTagConfigScript() }}
      />
    </>
  );
}
