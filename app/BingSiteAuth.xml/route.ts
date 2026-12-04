import { bingSiteAuthXml, bingVerificationCode } from "@/lib/indexnow";

export function GET() {
  const code = bingVerificationCode();
  if (!code) return new Response(null, { status: 404 });
  return new Response(bingSiteAuthXml(code), {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
