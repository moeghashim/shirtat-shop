# Ad click and campaign attribution

Checkout runs on `checkout.shirtat.co`, and Shop Pay continues on `shop.app`. The storefront records the landing query before either hop, then puts it on the cart so the Shopify order keeps it.

## What is stored

On the first page load, before a client navigation can drop the query:

| Landing param                                                         | Last touch            | First touch  | Also written                                                 |
| --------------------------------------------------------------------- | --------------------- | ------------ | ------------------------------------------------------------ |
| `gclid`                                                               | `_gclid`              | `_ft_gclid`  | Cookie `_gcl_aw=GCL.<unix seconds>.<gclid>` on `.shirtat.co` |
| `wbraid`, or `gbraid` when there is no `wbraid`                       | `_wbraid` / `_gbraid` |              | Cookie `_gcl_gb=GCL.<unix seconds>.<id>` on `.shirtat.co`    |
| `fbclid`                                                              | `_fbclid`             | `_ft_fbclid` | Cookie `_fbc=fb.1.<unix ms>.<fbclid>` on `.shirtat.co`       |
| `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` | `_utm_*`              | `_ft_utm_*`  |                                                              |
| Meta `_fbp` / `_fbc` once the browser has them                        | `_fbp`, `_fbc`        |              | Re-set on `.shirtat.co` so checkout can read them            |

Hidden cart attributes (the key starts with `_`) are not shown to the shopper. Shopify copies them onto the order as note attributes. The same keys are added to the checkout URL as `attributes[_gclid]` and so on, which is what a Shop Pay permalink applies when it creates the checkout. `gclid`, `gbraid`, and `wbraid` are also kept as query parameters on that URL.

`_gcl_aw` is the cookie the Google tag reads. `checkout.shirtat.co` is a subdomain of `shirtat.co`, so a cookie set on `.shirtat.co` is sent when the thank-you page loads, including after Shop Pay. The storefront Google tag (`G-6DT5S4QRGT` and `AW-18587183573`) uses `cookie_domain=shirtat.co` on that host and accepts the cross-domain linker. The linker is for a hop that leaves `.shirtat.co`. It is not required for checkout itself.

Cookies last 90 days. A preview host that is not `shirtat.co` gets a host-only cookie, so a Vercel preview cannot plant `_gcl_aw` on checkout. The cart attributes still travel with the Shopify cart.

Nothing is stored when Global Privacy Control is on, when Shopify Customer Privacy refuses analytics, marketing, or sale of data, or when the `_tracking_consent` cookie records a refusal. A refusal clears the click cookies this page set.

## First touch and last touch

Last touch is the campaign to credit for this order. First touch is the first landing in the 90-day window that carried any of those params. A later visit with none of them changes nothing.

- A landing with any `utm_*` replaces the whole last-touch UTM set. A param missing from that landing is cleared, so a new campaign does not keep the previous `utm_content`.
- `gclid`, `gbraid`, and `wbraid` update only when a new value arrives. A Meta click does not clear a Google click id. Google's own `_gcl_aw` works the same way.
- `fbclid` updates only when a new value arrives. A Google click does not clear it.
- First touch is written once. A later click does not replace `_ft_*`.

## Merchant steps that are not in this repo

The storefront does not send a Meta Purchase event. The paid-order webhook sends a server Purchase with `event_id` `purchase_<order id>`. The browser Purchase that shares that id is the custom pixel in `docs/meta-pixel.md`. The Facebook & Instagram channel's data sharing sends a separate Purchase and has to be off, or Meta counts the order twice. Enhanced conversions are a switch in the Google & YouTube app. This repo does not change that switch.
