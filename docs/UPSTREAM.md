# Upstream template

Shirtat's storefront starts from the [Vercel Shop template](https://github.com/vercel/shop). Commerce still comes from Shopify, the app is this Next.js storefront, and the shopping assistant is the Eve agent in `agent/`. The template is a reference for those three layers. It is not a replacement for the bilingual routes, the assistant, designers, print-on-demand, or analytics.

## Pin

`.vercel-shop/template.json` is the only record of how far Shirtat has taken the template.

| Field     | Meaning                                                                                                    |
| --------- | ---------------------------------------------------------------------------------------------------------- |
| `version` | Latest `template@` release whose changes were all decided. Not a claim that the tree matches that release. |
| `commit`  | Full commit the `template@<version>` tag points at in `vercel/shop`.                                       |

The pin is `template@2026.12.1` (`aa2013dadececfd84216d6f0a9bf4f986f3fe753`). The storefront was created from `template@2026.10.0` (`5ce6fb457ba7bf2419984d5882635aea53ec57c2`) and brought through `2026.10.2` in `1c114f9fc3abf04a7674989e08dbdb1a4f93fdbe`, then through `2026.11.4` and `2026.12.1`. Bump `version` and `commit` together, and only after every item in that release is applied, already present, not applicable, or explicitly skipped.

## What stays Shirtat's

These do not get replaced by a template file:

- English URLs stay unprefixed. Arabic is `/ar` and `dir="rtl"`. Route files live under `app/[locale]`.
- `package.json` stays on Node.js 24. Template releases through `2026.12.1` set `engines` to Node.js 26.
- `agent/agent.ts` keeps `experimental.workflow.retention` at `"default"`. Template `2026.11.3` removes that override. Anonymous sessions then drop run data and chat restore breaks.
- The shopping assistant stays on eve 0.83 and its current panel. Template `2026.11.0`, `2026.11.3`, `2026.12.0`, and `2026.12.1` replace the session API and the chat UI with eve 1.x. Do not take that upgrade unless the current panel still opens, answers, and restores.
- Shopper copy stays in the English and Arabic message catalogs. Do not replace them with the template's inline-copy i18n.
- Collection refine routes stay under `app/[locale]/collections`, and `proxy.ts` still rewrites a filtered or sorted collection onto them. Template `2026.11.4` deletes those routes. Browse URLs are built from that public path.
- Collection pages keep the Shirtat header (designer credit and bilingual leads). The template collection hero is not mounted.
- Checkout stays on `checkout.shirtat.co`. Ad click ids, UTMs, and the cross-domain linker stay on the checkout URL.
- GA4 events and the Google tag stay as they are.
- `POST /api/webhooks/shopify` stays active for `orders/paid`, `orders/updated`, Printify fulfillment, and IndexNow. Template `2026.12.0` gates that route behind `shopify.webhooks.isEnabled`, which defaults to false. The Shirtat route does not read the flag. `shopify.events` stays off.
- `robots.ts` uses exact paths. A `/*/` disallow also hides product handles such as `/products/cart`. Designer, creator, and filtered collection URLs stay disallowed.
- `proxy.ts` and `lib/collections/server.ts` also carry the local-currency work. A template sync should touch them only for the template change itself.

`docs/CUSTOMIZATIONS.md` lists every template file this repo has edited.

## See what a release changes

```bash
git remote add upstream https://github.com/vercel/shop.git   # once
git fetch upstream tag template@2026.11.4 tag template@2026.12.1
node scripts/upstream-diff.mjs --target template@2026.12.1
```

The pin is read from `.vercel-shop/template.json`. Omit `--target` to compare with the newest stable `template@` release. The script lists every file the release changes and classifies it:

| Class                  | Meaning                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `clean`                | Shirtat matches the pin (or the file is new upstream and absent here). A 3-way merge result is the upstream file. |
| `customised`           | Shirtat edited the file. Merge it by hand.                                                                        |
| `shirtat-only/removed` | Shirtat no longer has that path. Locale routes are usually a move to `app/[locale]/…`.                            |
| `conflict`             | The 3-way merge did not apply. Nothing is written.                                                                |

`--apply` writes the clean result on the current branch. It refuses to run on `main`. It does not commit, and it never writes `.vercel-shop/template.json`. A clean delete can still break typecheck when a customised file imports the deleted module. The draft pull request is where that shows up.

## Apply a release

Do one release at a time, oldest first. Read that release's notes before editing (`gh api repos/vercel/shop/releases/tags/template@<version> --jq .body`).

1. Fetch the tag: `git fetch upstream tag template@<version>`.
2. Diff it: `node scripts/upstream-diff.mjs --target template@<version>`.
3. Branch from `main`. Run `node scripts/upstream-diff.mjs --target template@<version> --apply` so unedited files update.
4. Merge each customised file by hand. Keep the Shirtat behavior listed above. A `// shirtat:` … `// end shirtat` comment marks an edit that has to stay in a template file.
5. Validate English and Arabic (home, a collection, a product with a colour change and add to cart, and the cart), `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build`.
6. Check Lighthouse on the preview for `/` and a product, mobile and desktop, against production. Confirm chat restore, checkout on `checkout.shirtat.co`, GA4, the Google tag, and the print webhook.
7. When every item in the release is decided, set `version` and `commit` in `.vercel-shop/template.json` to that tag. Leave the pin where it is if any item is still open.

## Weekly draft

`.github/workflows/upstream-template-check.yml` runs every Monday and on demand. It compares the pin with the latest stable `template@` release. When that release is newer and no open pull request already tracks it, the workflow branches `upstream/template-<version>`, applies clean files, runs typecheck, lint, and tests, and opens a **draft** pull request titled `Template update <version>`. The body has the release notes, the three file lists, and the checklist above.

The workflow uses the default `GITHUB_TOKEN` with `contents: write` and `pull-requests: write`. It adds no secrets and it does not merge. A failing check still leaves the draft open so the file lists are reviewable. Close the draft without merging if the release should wait.
