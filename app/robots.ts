import type { MetadataRoute } from "next";

import { shopConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        allow: "/",
        disallow: [
          "/cart",
          "/account",
          "/login",
          "/search",
          "/*/cart",
          "/*/account",
          "/*/login",
          "/*/search",
          "/collections/*?*sort=",
          "/collections/*?*filter.",
          "/*/collections/*?*sort=",
          "/*/collections/*?*filter.",
          "/designers/*?*sort=",
          "/designers/*?*filter.",
          "/*/designers/*?*sort=",
          "/*/designers/*?*filter.",
          "/creators/dashboard",
          "/creators/signin",
          "/creators/forgot",
          "/creators/reset",
          "/creators/details",
          "/*/creators/dashboard",
          "/*/creators/signin",
          "/*/creators/forgot",
          "/*/creators/reset",
          "/*/creators/details",
          "/api/",
        ],
        userAgent: "*",
      },
    ],
    sitemap: `${shopConfig.site.url}/sitemap.xml`,
  };
}
