import type { MetadataRoute } from "next";

import { shopConfig } from "@/lib/config";

const TRANSACTIONAL_PATHS = [
  "/admin",
  "/api/",
  "/__shopify",
  "/checkout",
  "/buy/",
  "/cart",
  "/account",
  "/login",
  "/search",
  "/ar/cart",
  "/ar/account",
  "/ar/login",
  "/ar/search",
];

const FILTER_PATHS = [
  "/collections/*?*sort=",
  "/collections/*?*filter.",
  "/ar/collections/*?*sort=",
  "/ar/collections/*?*filter.",
  "/designers/*?*sort=",
  "/designers/*?*filter.",
  "/ar/designers/*?*sort=",
  "/ar/designers/*?*filter.",
];

const CREATOR_PATHS = [
  "/creators/dashboard",
  "/creators/signin",
  "/creators/forgot",
  "/creators/reset",
  "/creators/details",
  "/ar/creators/dashboard",
  "/ar/creators/signin",
  "/ar/creators/forgot",
  "/ar/creators/reset",
  "/ar/creators/details",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        allow: "/",
        disallow: [...TRANSACTIONAL_PATHS, ...FILTER_PATHS, ...CREATOR_PATHS],
        userAgent: "*",
      },
      {
        allow: "/",
        disallow: TRANSACTIONAL_PATHS,
        userAgent: ["AdsBot-Google", "AdsBot-Google-Mobile"],
      },
    ],
    sitemap: `${shopConfig.site.url}/sitemap.xml`,
  };
}
