import { withBotId } from "botid/next/config";
import { withEve } from "eve/next";
import type { NextConfig } from "next";

import { adminRedirects } from "./lib/admin-api/urls";
import { shopConfig } from "./lib/config";
import { withShopConfig } from "./lib/config/server";
import { shirtatRedirects } from "./lib/shirtat/redirects";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // shirtat: root not-found, and custom-order uploads above the default body limit
  experimental: {
    globalNotFound: true,
    serverActions: { bodySizeLimit: "4.5mb" },
  },
  // end shirtat
  async redirects() {
    // shirtat: retired print URLs and the owner admin
    return [...shirtatRedirects(), ...adminRedirects()];
    // end shirtat
  },
  images: {
    // shirtat: phone-sized sources so a phone does not download a 1320px LCP image
    deviceSizes: [640, 750, 828, 1080, 1320, 1920],
    imageSizes: [128, 256, 384],
    formats: ["image/avif", "image/webp"],
    // end shirtat
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        hostname: "cdn.shopify.com",
        protocol: "https",
      },
    ],
    unoptimized: !!process.env.V0_CALLBACK_URL,
  },
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        as: "*.css",
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default withShopConfig(nextConfig, [
  shopConfig.botid.isEnabled && withBotId,
  shopConfig.agent.isEnabled && withEve,
]);
