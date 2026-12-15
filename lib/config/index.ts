import type { ShopConfig } from "./types";

const defaultUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

// shirtat: checkout code for shoppers who arrive from an AI assistant. Created in Shopify admin, not in this app.
export const AI_ASSISTANT_DISCOUNT_CODE = "SHIRTAT-AI";
// end shirtat

export const shopConfig = {
  agent: {
    // shirtat: the shopping assistant is on
    isEnabled: true,
    // end shirtat
  },
  analytics: {
    shopify: {
      consent: {
        isEnabled: false,
        mode: "default-banner",
      },
      // shirtat: storefront customer events for the Google & YouTube and Meta channels. The banner shows only where a choice is required.
      isEnabled: true,
      // end shirtat
    },
    speedInsights: {
      isEnabled: false,
    },
    vercel: {
      isEnabled: false,
    },
  },
  auth: {
    isEnabled: false,
  },
  botid: {
    checkLevel: "basic",
    isEnabled: false,
  },
  cart: {
    orderNote: {
      isEnabled: true,
    },
  },
  localization: {
    country: "US",
    language: "EN",
    locale: "en-US" as const,
  },
  pdp: {
    bundles: {
      isEnabled: true,
    },
    buyWithShop: {
      isEnabled: true,
    },
    complementaryProducts: {
      isEnabled: true,
    },
    quantityPicker: {
      isEnabled: true,
    },
    relatedProducts: {
      isEnabled: true,
    },
  },
  redirects: {
    shopifyNotFound: {
      isEnabled: false,
    },
  },
  search: {
    isEnabled: true,
  },
  shopify: {
    events: {
      isEnabled: false,
    },
    // shirtat: Printify fulfillment and IndexNow run on every verified webhook. The route does not read this flag.
    webhooks: {
      isEnabled: true,
    },
    webmcp: {
      // shirtat: on by itself. Folding this into isShopifyScriptsEnabled would also load the privacy banner.
      isEnabled: true,
      // end shirtat
    },
  },
  // shirtat: public name and description
  site: {
    description:
      "Arabic calligraphy apparel: T-shirts, hoodies, sweatshirts and totes with Arabic poetry, humor and culture.",
    name: "Shirtat",
    url: defaultUrl,
  },
  // end shirtat
} satisfies ShopConfig;

// shirtat: WebMCP loads on its own, and only in browsers that expose the model-context API.
// Folding it into this flag would also load Shopify's privacy banner and analytics bus.
// end shirtat
export const isShopifyScriptsEnabled =
  shopConfig.analytics.shopify.isEnabled || shopConfig.analytics.shopify.consent.isEnabled;
