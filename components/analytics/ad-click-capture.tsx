import { adClickCaptureScript } from "@/lib/analytics";

// Runs in the initial HTML, before a client navigation can drop the landing query.
export function AdClickCapture() {
  return (
    <script
      id="shirtat-ad-click"
      // oxlint-disable-next-line react/no-danger -- Static first-party capture from adClickCaptureScript, not merchant HTML.
      dangerouslySetInnerHTML={{ __html: adClickCaptureScript() }}
    />
  );
}
