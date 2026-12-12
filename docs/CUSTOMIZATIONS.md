# Shirtat customizations

Shirtat is the Vercel Shop template at `template@2026.12.1` (`aa2013dadececfd84216d6f0a9bf4f986f3fe753`) plus the files below. Regenerate this document with `node scripts/customizations.mjs`.

A template file is modified when its contents differ from the pin at the same path. A rename or a deletion is listed on its own. Files that exist only in Shirtat are counted by directory, not listed one by one.

The shopping assistant (`agent/`, `components/agent/`, `lib/agent/`) is a Shirtat-owned fork. `agent/agent.ts` keeps `experimental.workflow.retention` at `default`. Template 2026.11.3 removes that override, and chat restore breaks without it. Do not replace that tree from the template.

Country and presentment currency live in `lib/commerce`. `proxy.ts` rewrites a non-US market onto an internal segment, and `lib/collections/server.ts` loads that market. A template sync should not rewrite those files beyond the template change itself.

The column `12.1` is `yes` when `template@2026.12.1` changes that path relative to the pin. It is blank when the pin is that release.

## Counts

- Modified template files: 141
- Renamed template files: 16
- Removed template files: 29
- Shirtat-only files: 2817

## Back on the pin

These template files match the pin again. The behavior lives in a Shirtat module.

| Template file                    | Shirtat module                                                              |
| -------------------------------- | --------------------------------------------------------------------------- |
| `components/analytics/index.tsx` | `components/analytics/meta-pixel.tsx, mounted from app/[locale]/layout.tsx` |
| `lib/content/index.ts`           | `lib/shirtat/mentions.ts`                                                   |
| `lib/markdown/index.ts`          | `lib/shirtat/markdown.ts`                                                   |
| `lib/seo/server.ts`              | `lib/shirtat/sitemap.ts`                                                    |

Redirects called from `next.config.ts` live in `lib/shirtat/redirects.ts`. Arabic type and motion live in `app/shirtat.css`, imported by `app/globals.css`.

## Modified template files

| File                                                    | 12.1 | Why                                                                                                                                        | Where the logic lives                                   |
| ------------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `.agents/skills/enable-i18n/SKILL.md`                   |      | Arabic copy or locale-prefixed links.                                                                                                      | `.agents/skills/enable-i18n/SKILL.md`                   |
| `.env.example`                                          |      | Shirtat environment variables, marked with `# shirtat:`.                                                                                   | in this file                                            |
| `.nvmrc`                                                |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `.oxfmtrc.json`                                         |      | Ignore apps/ so the owner admin is not formatted with the storefront.                                                                      | in this file                                            |
| `.oxlintrc.json`                                        |      | Ignore apps/ so the owner admin is not linted with the storefront.                                                                         | in this file                                            |
| `.vercel-shop/template.json`                            |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `agent/agent.ts`                                        |      | Shopping assistant fork. Retention stays default so anonymous chats restore. Template 2026.11.3 removes that override.                     | `agent/`                                                |
| `agent/channels/eve.ts`                                 |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/instructions.ts`                                 |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/lib/cart.ts`                                     |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/lib/catalog.ts`                                  |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/tools/get-cart.ts`                               |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/tools/get-product-details.ts`                    |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/tools/get-recommendations.ts`                    |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/tools/present-products.ts`                       |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `agent/tools/search-policies.ts`                        |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `AGENTS.md`                                             |      | Shirtat assistant, voice, and Lighthouse rules. Marked sections stay.                                                                      | in this file                                            |
| `app/api/agent/session/route.ts`                        |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `app/api/webhooks/shopify/route.ts`                     |      | Print-on-demand routing, the paid-order webhook, and IndexNow pings. The route stays on and does not read shopify.webhooks.isEnabled.      | `app/api/webhooks/shopify/`                             |
| `app/global-error.tsx`                                  |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `app/globals.css`                                       |      | Imports app/shirtat.css for Arabic type, the marquee, and pop.                                                                             | `app/shirtat.css`                                       |
| `app/llms.txt/route.ts`                                 |      | Bilingual /llms.txt, including the AI checkout offer.                                                                                      | `lib/shirtat/markdown.ts`                               |
| `app/md/collections/[handle]/route.ts`                  |      | Bilingual collection markdown.                                                                                                             | `lib/shirtat/markdown.ts`                               |
| `app/md/products/[handle]/route.ts`                     |      | Bilingual product markdown.                                                                                                                | `lib/shirtat/markdown.ts`                               |
| `app/md/route.ts`                                       |      | Bilingual home markdown.                                                                                                                   | `lib/shirtat/markdown.ts`                               |
| `app/md/search/route.ts`                                |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `app/robots.ts`                                         |      | Exact disallow paths for cart, account, search, designers, creators, and filtered collections. A /*/ rule would also hide product handles. | in this file                                            |
| `app/sitemap.xml/route.ts`                              |      | Drops empty shards. Indexability lives in lib/shirtat/sitemap.ts.                                                                          | `lib/shirtat/sitemap.ts`                                |
| `app/sitemap/[shard]/route.ts`                          |      | Drops custom products, the contact duplicate, empty blogs, and Markdown URLs. HTML locale URLs stay.                                       | `lib/shirtat/sitemap.ts`                                |
| `components/action-bar/index.tsx`                       |      | Arabic RTL. Physical left/right CSS is logical start/end.                                                                                  | `components/action-bar/index.tsx`                       |
| `components/agent/agent-button.tsx`                     |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/agent-panel.tsx`                      |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/cart-bridge.tsx`                      |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/chat-message.tsx`                     |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/composer.tsx`                         |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/shopping-results.tsx`                 |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/agent/thinking.tsx`                         |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `components/analytics/trackers.tsx`                     |      | view_item and view_cart use the shown currency and the English catalog title.                                                              | `lib/analytics/ga4-events.ts`                           |
| `components/blog/blog-index.tsx`                        |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/blog/blog-index.tsx`                        |
| `components/cart/cart-page.tsx`                         |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/cart-page.tsx`                         |
| `components/cart/cart-ui.tsx`                           |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/cart/context.tsx`                           |      | Reprices an open cart when its country differs from the page, and snapshots the cart for GA4.                                              | `lib/commerce`                                          |
| `components/cart/discount-form.tsx`                     |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/discount-form.tsx`                     |
| `components/cart/line-item.tsx`                         |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/line-item.tsx`                         |
| `components/cart/notifications.tsx`                     |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/notifications.tsx`                     |
| `components/cart/overlay.tsx`                           |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/overlay.tsx`                           |
| `components/cart/summary.tsx`                           |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/summary.tsx`                           |
| `components/cart/warnings.tsx`                          |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/cart/warnings.tsx`                          |
| `components/collections/browse.tsx`                     |      | Collection grid and Arabic copy.                                                                                                           | in this file                                            |
| `components/collections/collection-browse-provider.tsx` |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/collections/collection-browse-provider.tsx` |
| `components/collections/collection-page.tsx`            |      | Collection header, designer credit, and Arabic copy.                                                                                       | in this file                                            |
| `components/collections/filters-client.tsx`             |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/collections/filters-client.tsx`             |
| `components/collections/infinite-product-grid.tsx`      |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/collections/infinite-product-grid.tsx`      |
| `components/collections/sort-select.tsx`                |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/collections/sort-select.tsx`                |
| `components/collections/toolbar.tsx`                    |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/collections/toolbar.tsx`                    |
| `components/error/error-boundary-content.tsx`           |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/error/error-boundary-content.tsx`           |
| `components/footer/index.tsx`                           |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/footer/social-links.tsx`                    |      | 44px hit targets. Marked in SocialLinks.                                                                                                   | in this file                                            |
| `components/nav/account.tsx`                            |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/nav/account.tsx`                            |
| `components/nav/cart-client.tsx`                        |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/nav/cart.tsx`                               |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/nav/cart.tsx`                               |
| `components/nav/index.tsx`                              |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/nav/mobile-menu.tsx`                        |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/nav/mobile-menu.tsx`                        |
| `components/nav/quick-links.tsx`                        |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/nav/search-modal.tsx`                       |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/nav/search-modal.tsx`                       |
| `components/product-card/components.tsx`                |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-card/product-card.tsx`              |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-card/quick-shop.tsx`                |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product-card/quick-shop.tsx`                |
| `components/product-detail/bundle-components.tsx`       |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/buy-buttons.tsx`             |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product-detail/buy-buttons.tsx`             |
| `components/product-detail/color-picker.tsx`            |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/complementary-products.tsx`  |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/gift-card-purchase-form.tsx` |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product-detail/gift-card-purchase-form.tsx` |
| `components/product-detail/lightbox.tsx`                |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product-detail/lightbox.tsx`                |
| `components/product-detail/option-picker.tsx`           |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/product-detail-section.tsx`  |      | Product page order, designer credit, specs, and Arabic copy.                                                                               | in this file                                            |
| `components/product-detail/product-form.tsx`            |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product-detail/product-form.tsx`            |
| `components/product-detail/product-info.tsx`            |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/product-media.tsx`           |      | Product gallery.                                                                                                                           | in this file                                            |
| `components/product-detail/product-price.tsx`           |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/product-detail/schema.tsx`                  |      | Brand, SKU, and the return policy in product JSON-LD.                                                                                      | in this file                                            |
| `components/product/price.tsx`                          |      | Formats the amount and currency Shopify returned for the market.                                                                           | `lib/money/index.ts`                                    |
| `components/product/products-grid.tsx`                  |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product/products-grid.tsx`                  |
| `components/product/related-products-section.tsx`       |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/product/related-products-section.tsx`       |
| `components/schema/breadcrumb-schema.tsx`               |      | Locale-aware breadcrumbs.                                                                                                                  | in this file                                            |
| `components/schema/collection-schema.tsx`               |      | Locale-aware collection JSON-LD.                                                                                                           | in this file                                            |
| `components/schema/site-schema.tsx`                     |      | Shirtat site name and locale URLs.                                                                                                         | in this file                                            |
| `components/ui/accordion.tsx`                           |      | Arabic RTL. Physical left/right CSS is logical start/end.                                                                                  | `components/ui/accordion.tsx`                           |
| `components/ui/auto-play-video.tsx`                     |      | Arabic RTL. Physical left/right CSS is logical start/end.                                                                                  | `components/ui/auto-play-video.tsx`                     |
| `components/ui/bubble.tsx`                              |      | Arabic RTL. Physical left/right CSS is logical start/end.                                                                                  | `components/ui/bubble.tsx`                              |
| `components/ui/dialog.tsx`                              |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/ui/dialog.tsx`                              |
| `components/ui/link.tsx`                                |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/ui/link.tsx`                                |
| `components/ui/sections.tsx`                            |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `components/ui/select.tsx`                              |      | Arabic RTL. Physical left/right CSS is logical start/end.                                                                                  | `components/ui/select.tsx`                              |
| `components/ui/sheet.tsx`                               |      | Arabic copy or locale-prefixed links.                                                                                                      | `components/ui/sheet.tsx`                               |
| `components/ui/swatch.tsx`                              |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/agent/cart/client.ts`                              |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `lib/agent/cart/index.ts`                               |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `lib/agent/products/index.ts`                           |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `lib/agent/products/types.ts`                           |      | Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.                                           | `agent/, components/agent/, lib/agent/`                 |
| `lib/analytics/client.ts`                               |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/auth/request.ts`                                   |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/auth/server.ts`                                    |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/botid/index.ts`                                    |      | BotID also covers POST /api/agent/voice.                                                                                                   | in this file                                            |
| `lib/cart/client.ts`                                    |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/cart/index.ts`                                     |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/cart/request.ts`                                   |      | Sets buyerIdentity.countryCode before any other cart action.                                                                               | `lib/cart/buyer.ts`                                     |
| `lib/cart/server.ts`                                    |      | A new cart takes the request country. Reads stay out of the public cache.                                                                  | `lib/commerce/server.ts`                                |
| `lib/collections/action.ts`                             |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/collections/index.ts`                              |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/collections/server.ts`                             |      | Collection loading. Local-currency work also edits this file.                                                                              | in this file                                            |
| `lib/config/index.ts`                                   |      | Store name, the assistant, WebMCP, and the AI checkout code. Shopify webhooks stay on. Shopify events stay off.                            | in this file                                            |
| `lib/markdown/collection/index.ts`                      |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/markdown/not-found/index.ts`                       |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/markdown/product/index.ts`                         |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/markdown/representation/index.ts`                  |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/markdown/search/index.ts`                          |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/money/index.ts`                                    |      | Prices render as Shopify returns them. Marked in formatCurrencySymbol.                                                                     | in this file                                            |
| `lib/product/action.ts`                                 |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/product/client.ts`                                 |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/product/index.ts`                                  |      | Colour and size resolve on the page that is already open.                                                                                  | in this file                                            |
| `lib/product/server.ts`                                 |      | Product cache, including a short life for a missing handle.                                                                                | in this file                                            |
| `lib/product/types.ts`                                  |      | Card gallery order and the variant list used by the colour picker.                                                                         | in this file                                            |
| `lib/search/server.ts`                                  |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/seo/index.ts`                                      |      | Locale sitemap paths and Open Graph images.                                                                                                | in this file                                            |
| `lib/shopify/fragments/cart.ts`                         |      | Cart reads include buyerIdentity.countryCode.                                                                                              | in this file                                            |
| `lib/shopify/fragments/product/index.ts`                |      | Product fields the storefront reads beyond the template fragment.                                                                          | in this file                                            |
| `lib/shopify/fragments/variant/index.ts`                |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/shopify/html/server.ts`                            |      | Sanitizer keeps dir and lang so Arabic HTML stays RTL.                                                                                     | in this file                                            |
| `lib/shopify/operations/products/server.ts`             |      | Storefront product queries, including the variant list for the colour picker.                                                              | in this file                                            |
| `lib/shopify/operations/products/types.ts`              |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `lib/shopify/transforms/product/index.ts`               |      | Maps those product fields onto the storefront model.                                                                                       | in this file                                            |
| `lib/shopify/transforms/product/types.ts`               |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `next.config.ts`                                        |      | Image sizes, upload limit, and redirects. Redirects live in lib/shirtat/redirects.ts.                                                      | `lib/shirtat/redirects.ts`                              |
| `package.json`                                          |      | Shirtat dependencies and scripts. Node stays 24, eve stays 0.83, and next is 16.5.1.                                                       | in this file                                            |
| `pnpm-lock.yaml`                                        |      | Lockfile for the Shirtat dependency set.                                                                                                   | in this file                                            |
| `pnpm-workspace.yaml`                                   |      | Shirtat edit on a template file.                                                                                                           | in this file                                            |
| `proxy.ts`                                              |      | Locale routing and the request boundary. Local-currency work also edits this file.                                                         | in this file                                            |
| `README.md`                                             |      | Shirtat storefront readme.                                                                                                                 | in this file                                            |
| `tsconfig.json`                                         |      | Exclude apps/ from the storefront typecheck.                                                                                               | in this file                                            |
| `turbo.json`                                            |      | Shirtat environment variables are part of the cache key.                                                                                   | in this file                                            |

## Renamed template files

| Template path                                     | Shirtat path                                               | 12.1 | Why                                                    |
| ------------------------------------------------- | ---------------------------------------------------------- | ---- | ------------------------------------------------------ |
| `app/account/(authenticated)/addresses/page.tsx`  | `app/[locale]/account/(authenticated)/addresses/page.tsx`  |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/(authenticated)/error.tsx`           | `app/[locale]/account/(authenticated)/error.tsx`           |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/(authenticated)/layout.tsx`          | `app/[locale]/account/(authenticated)/layout.tsx`          |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/(authenticated)/orders/page.tsx`     | `app/[locale]/account/(authenticated)/orders/page.tsx`     |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/(authenticated)/page.tsx`            | `app/[locale]/account/(authenticated)/page.tsx`            |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/(authenticated)/profile/page.tsx`    | `app/[locale]/account/(authenticated)/profile/page.tsx`    |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/account/sign-in-failed/page.tsx`             | `app/[locale]/account/sign-in-failed/page.tsx`             |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/blogs/[blogHandle]/[articleHandle]/page.tsx` | `app/[locale]/blogs/[blogHandle]/[articleHandle]/page.tsx` |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/blogs/[blogHandle]/page.tsx`                 | `app/[locale]/blogs/[blogHandle]/page.tsx`                 |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/cart/page.tsx`                               | `app/[locale]/cart/page.tsx`                               |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/error.tsx`                                   | `app/[locale]/error.tsx`                                   |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/not-found.tsx`                               | `app/[locale]/not-found.tsx`                               |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/pages/[handle]/page.tsx`                     | `app/[locale]/pages/[handle]/page.tsx`                     |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/policies/[handle]/page.tsx`                  | `app/[locale]/policies/[handle]/page.tsx`                  |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/products/[handle]/page.tsx`                  | `app/[locale]/products/[handle]/page.tsx`                  |      | Locale route. English stays unprefixed. Arabic is /ar. |
| `app/search/page.tsx`                             | `app/[locale]/search/page.tsx`                             |      | Locale route. English stays unprefixed. Arabic is /ar. |

## Removed template files

| Template path                                      | 12.1 | Why                                                                    | Where it went                                               |
| -------------------------------------------------- | ---- | ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| `agent/tools/browse-collections.ts`                |      | Removed from the template path.                                        | removed                                                     |
| `agent/tools/search-products.ts`                   |      | Removed from the template path.                                        | removed                                                     |
| `agent/tools/update-cart.ts`                       |      | Removed from the template path.                                        | removed                                                     |
| `app/account/(authenticated)/orders/[id]/page.tsx` |      | Replaced by app/[locale]/account/(authenticated)/orders/[id]/page.tsx. | `app/[locale]/account/(authenticated)/orders/[id]/page.tsx` |
| `app/api/events/shopify/route.ts`                  |      | Removed from the template path.                                        | removed                                                     |
| `app/apple-icon.png`                               |      | Removed from the template path.                                        | removed                                                     |
| `app/collections/[handle]/page.tsx`                |      | Replaced by app/[locale]/collections/[handle]/page.tsx.                | `app/[locale]/collections/[handle]/page.tsx`                |
| `app/collections/all/page.tsx`                     |      | Replaced by app/[locale]/collections/all/page.tsx.                     | `app/[locale]/collections/all/page.tsx`                     |
| `app/collections/page.tsx`                         |      | Replaced by app/[locale]/collections/page.tsx.                         | `app/[locale]/collections/page.tsx`                         |
| `app/favicon.ico`                                  |      | Removed from the template path.                                        | removed                                                     |
| `app/icon.svg`                                     |      | Removed from the template path.                                        | removed                                                     |
| `app/layout.tsx`                                   |      | Replaced by app/[locale]/layout.tsx.                                   | `app/[locale]/layout.tsx`                                   |
| `app/manifest.ts`                                  |      | Removed from the template path.                                        | removed                                                     |
| `app/page.tsx`                                     |      | Replaced by app/[locale]/page.tsx.                                     | `app/[locale]/page.tsx`                                     |
| `components/account/buy-again-button.tsx`          |      | Removed from the template path.                                        | removed                                                     |
| `components/cart/note-form.tsx`                    |      | Removed from the template path.                                        | removed                                                     |
| `components/collections/collection-hero.tsx`       |      | Removed from the template path.                                        | removed                                                     |
| `lib/agent/messages/index.ts`                      |      | Removed from the template path.                                        | removed                                                     |
| `lib/agent/tools/index.ts`                         |      | Removed from the template path.                                        | removed                                                     |
| `lib/cache-tags/server.ts`                         |      | Removed from the template path.                                        | removed                                                     |
| `lib/cache-tags/types.ts`                          |      | Removed from the template path.                                        | removed                                                     |
| `lib/markdown/representation/types.ts`             |      | Removed from the template path.                                        | removed                                                     |
| `lib/media/index.ts`                               |      | Removed from the template path.                                        | removed                                                     |
| `lib/shopify/catalog/types.ts`                     |      | Removed from the template path.                                        | removed                                                     |
| `lib/shopify/hmac/server.ts`                       |      | Removed from the template path.                                        | removed                                                     |
| `lib/shopify/i18n/index.ts`                        |      | Removed from the template path.                                        | removed                                                     |
| `lib/shopify/operations/catalog/server.ts`         |      | Removed from the template path.                                        | removed                                                     |
| `lib/shopify/operations/localization/server.ts`    |      | Removed from the template path.                                        | removed                                                     |
| `public/og-default.png`                            |      | Removed from the template path.                                        | removed                                                     |

## Shirtat-only files

| Directory                      | Files |
| ------------------------------ | ----- |
| `.agents`                      | 1647  |
| `apps/admin`                   | 725   |
| `public`                       | 117   |
| `app/[locale]`                 | 44    |
| `lib/creators`                 | 28    |
| `lib/guides`                   | 14    |
| `agent`                        | 12    |
| `lib/catalog`                  | 11    |
| `lib/custom`                   | 11    |
| `app`                          | 10    |
| `lib/agent`                    | 10    |
| `lib/i18n`                     | 10    |
| `scripts`                      | 9     |
| `components/home`              | 8     |
| `lib/product`                  | 8     |
| `lib/admin-api`                | 7     |
| `lib/analytics`                | 7     |
| `app/api/internal`             | 6     |
| `components/analytics`         | 6     |
| `lib/chat-review`              | 6     |
| `lib/markdown`                 | 6     |
| `app/api/webhooks`             | 5     |
| `components/agent`             | 5     |
| `components/custom`            | 5     |
| `lib/meta`                     | 5     |
| `lib/seo`                      | 5     |
| `lib/seo-plan`                 | 5     |
| `app/api/creators`             | 4     |
| `components/product-detail`    | 4     |
| `docs`                         | 4     |
| `lib/designers`                | 4     |
| `lib/print-methods`            | 4     |
| `lib/shirtat`                  | 4     |
| `.github`                      | 3     |
| `components/creators`          | 3     |
| `components/print-methods`     | 3     |
| `lib/search-console`           | 3     |
| `lib/shopify`                  | 3     |
| `components/announcement`      | 2     |
| `components/designers`         | 2     |
| `components/guides`            | 2     |
| `components/nav`               | 2     |
| `lib/announcement`             | 2     |
| `lib/cache-tags`               | 2     |
| `lib/cart`                     | 2     |
| `lib/commerce`                 | 2     |
| `lib/home`                     | 2     |
| `lib/indexnow`                 | 2     |
| `app/api/agent`                | 1     |
| `app/api/custom`               | 1     |
| `app/api/designers`            | 1     |
| `app/api/events`               | 1     |
| `app/api/meta`                 | 1     |
| `components/account`           | 1     |
| `components/cart`              | 1     |
| `components/content`           | 1     |
| `components/i18n`              | 1     |
| `components/legal`             | 1     |
| `components/product-card`      | 1     |
| `components/sales-figures.tsx` | 1     |
| `components/seo`               | 1     |
| `components/shopify`           | 1     |
| `lib/collections`              | 1     |
| `lib/config`                   | 1     |
| `lib/content`                  | 1     |
| `lib/legal`                    | 1     |
| `lib/log`                      | 1     |
| `lib/media`                    | 1     |
| `lib/roadmap`                  | 1     |
| `lib/sales`                    | 1     |
| `lighthouserc.json`            | 1     |
| `SHOPIFY_CANONICAL_FIX.md`     | 1     |
| `skills-lock.json`             | 1     |
| `vercel.json`                  | 1     |

`lib/shirtat/` holds behavior that used to sit inside template files. `apps/admin` is the owner admin and is not part of the storefront template.
