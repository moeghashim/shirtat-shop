#!/usr/bin/env node
/**
 * Regenerate docs/CUSTOMIZATIONS.md from the pin in .vercel-shop/template.json.
 *
 *   node scripts/customizations.mjs
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const UPSTREAM = "https://github.com/vercel/shop.git";
const OUT = path.join(ROOT, "docs/CUSTOMIZATIONS.md");
const TARGET = "template@2026.12.1";

const MOVED = [
  [
    "components/analytics/index.tsx",
    "components/analytics/meta-pixel.tsx, mounted from app/[locale]/layout.tsx",
  ],
  ["lib/content/index.ts", "lib/shirtat/mentions.ts"],
  ["lib/markdown/index.ts", "lib/shirtat/markdown.ts"],
  ["lib/seo/server.ts", "lib/shirtat/sitemap.ts"],
];

const NOTES = {
  ".env.example": ["Shirtat environment variables, marked with `# shirtat:`.", "in this file"],
  ".oxfmtrc.json": [
    "Ignore apps/ so the owner admin is not formatted with the storefront.",
    "in this file",
  ],
  ".oxlintrc.json": [
    "Ignore apps/ so the owner admin is not linted with the storefront.",
    "in this file",
  ],
  "AGENTS.md": [
    "Shirtat assistant, voice, and Lighthouse rules. Marked sections stay.",
    "in this file",
  ],
  "README.md": ["Shirtat storefront readme.", "in this file"],
  "agent/agent.ts": [
    "Shopping assistant fork. Retention stays default so anonymous chats restore. Template 2026.11.3 removes that override.",
    "agent/",
  ],
  ".agents/skills/enable-analytics/SKILL.md": [
    "Description tells agents when to load the skill.",
    "in this file",
  ],
  ".agents/skills/enable-shopify-markets/SKILL.md": [
    "Description tells agents when to load the skill.",
    "in this file",
  ],
  ".agents/skills/enable-shopify-menus/SKILL.md": [
    "Description tells agents when to load the skill.",
    "in this file",
  ],
  "app/globals.css": [
    "Imports app/shirtat.css for Arabic type, the marquee, and pop.",
    "app/shirtat.css",
  ],
  "app/llms.txt/route.ts": [
    "Bilingual /llms.txt, including the AI checkout offer.",
    "lib/shirtat/markdown.ts",
  ],
  "app/md/collections/[handle]/route.ts": [
    "Bilingual collection markdown.",
    "lib/shirtat/markdown.ts",
  ],
  "app/md/products/[handle]/route.ts": ["Bilingual product markdown.", "lib/shirtat/markdown.ts"],
  "app/md/route.ts": ["Bilingual home markdown.", "lib/shirtat/markdown.ts"],
  "app/sitemap.xml/route.ts": [
    "Drops empty shards. Indexability lives in lib/shirtat/sitemap.ts.",
    "lib/shirtat/sitemap.ts",
  ],
  "app/sitemap/[shard]/route.ts": [
    "Drops custom products, the contact duplicate, empty blogs, and Markdown URLs. HTML locale URLs stay.",
    "lib/shirtat/sitemap.ts",
  ],
  "components/collections/browse.tsx": ["Collection grid and Arabic copy.", "in this file"],
  "components/collections/collection-page.tsx": [
    "Collection header, designer credit, and Arabic copy.",
    "in this file",
  ],
  "components/footer/social-links.tsx": [
    "44px hit targets. Marked in SocialLinks.",
    "in this file",
  ],
  "components/product-detail/product-detail-section.tsx": [
    "Product page order, designer credit, specs, and Arabic copy.",
    "in this file",
  ],
  "components/product-detail/product-media.tsx": ["Product gallery.", "in this file"],
  "components/product-detail/schema.tsx": [
    "Brand, SKU, and the return policy in product JSON-LD.",
    "in this file",
  ],
  "components/schema/breadcrumb-schema.tsx": ["Locale-aware breadcrumbs.", "in this file"],
  "components/schema/collection-schema.tsx": ["Locale-aware collection JSON-LD.", "in this file"],
  "components/schema/site-schema.tsx": ["Shirtat site name and locale URLs.", "in this file"],
  "lib/product/index.ts": [
    "Colour and size resolve on the page that is already open.",
    "in this file",
  ],
  "lib/product/server.ts": [
    "Product cache, including a short life for a missing handle.",
    "in this file",
  ],
  "lib/product/types.ts": [
    "Card gallery order and the variant list used by the colour picker.",
    "in this file",
  ],
  "lib/seo/index.ts": ["Locale sitemap paths and Open Graph images.", "in this file"],
  "lib/shopify/fragments/product/index.ts": [
    "Product fields the storefront reads beyond the template fragment.",
    "in this file",
  ],
  "lib/shopify/operations/products/server.ts": [
    "Storefront product queries, including the variant list for the colour picker.",
    "in this file",
  ],
  "lib/shopify/transforms/product/index.ts": [
    "Maps those product fields onto the storefront model.",
    "in this file",
  ],
  "app/api/webhooks/shopify/route.ts": [
    "Print-on-demand routing, the paid-order webhook, and IndexNow pings. The route stays on and does not read shopify.webhooks.isEnabled.",
    "app/api/webhooks/shopify/",
  ],
  "app/robots.ts": [
    "Exact disallow paths for cart, account, search, designers, creators, and filtered collections. A /*/ rule would also hide product handles.",
    "in this file",
  ],
  "lib/collections/server.ts": [
    "Collection loading. Local-currency work also edits this file.",
    "in this file",
  ],
  "lib/config/index.ts": [
    "Store name, the assistant, WebMCP, and the AI checkout code. Shopify webhooks stay on. Shopify events stay off.",
    "in this file",
  ],
  "lib/money/index.ts": [
    "Prices render as Shopify returns them. Marked in formatCurrencySymbol.",
    "in this file",
  ],
  "lib/shopify/html/server.ts": [
    "Sanitizer keeps dir and lang so Arabic HTML stays RTL.",
    "in this file",
  ],
  "lib/botid/index.ts": ["BotID also covers POST /api/agent/voice.", "in this file"],
  "components/analytics/trackers.tsx": [
    "view_item and view_cart use the shown currency and the English catalog title.",
    "lib/analytics/ga4-events.ts",
  ],
  "components/cart/context.tsx": [
    "Reprices an open cart when its country differs from the page, and snapshots the cart for GA4.",
    "lib/commerce",
  ],
  "components/product/price.tsx": [
    "Formats the amount and currency Shopify returned for the market.",
    "lib/money/index.ts",
  ],
  "lib/cart/request.ts": [
    "Sets buyerIdentity.countryCode before any other cart action.",
    "lib/cart/buyer.ts",
  ],
  "lib/cart/server.ts": [
    "A new cart takes the request country. Reads stay out of the public cache.",
    "lib/commerce/server.ts",
  ],
  "lib/shopify/fragments/cart.ts": [
    "Cart reads include buyerIdentity.countryCode.",
    "in this file",
  ],
  "next.config.ts": [
    "Image sizes, upload limit, and redirects. Redirects live in lib/shirtat/redirects.ts.",
    "lib/shirtat/redirects.ts",
  ],
  "package.json": [
    "Shirtat dependencies and scripts. Node stays 24, eve stays 0.83, and next is 16.5.1.",
    "in this file",
  ],
  "pnpm-lock.yaml": ["Lockfile for the Shirtat dependency set.", "in this file"],
  "proxy.ts": [
    "Locale routing and the request boundary. Local-currency work also edits this file.",
    "in this file",
  ],
  "tsconfig.json": ["Exclude apps/ from the storefront typecheck.", "in this file"],
  "turbo.json": ["Shirtat environment variables are part of the cache key.", "in this file"],
};

function run(args, allowFail = false) {
  const result = spawnSync("git", args, {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (!allowFail && result.status !== 0) {
    throw new Error(result.stderr || `git ${args.join(" ")} failed`);
  }
  return result;
}

function blob(rev, file) {
  const result = run(["rev-parse", "--verify", "--quiet", `${rev}:${file}`], true);
  return result.status === 0 ? result.stdout.trim() : null;
}

function ensureTag(tag) {
  if (run(["rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{}`], true).status === 0) return;
  const fetched = run(["fetch", "--no-tags", UPSTREAM, `refs/tags/${tag}:refs/tags/${tag}`], true);
  if (fetched.status !== 0) throw new Error(`Could not fetch ${tag}.`);
}

function workBlob(file) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) return null;
  const result = run(["hash-object", "--", file], true);
  return result.status === 0 ? result.stdout.trim() : null;
}

function parseStatus(from) {
  const text = run(["diff", "--name-status", "--find-renames", from]).stdout;
  const rows = [];
  for (const line of text.split("\n")) {
    if (!line) continue;
    const parts = line.split("\t");
    const status = parts[0];
    if (status.startsWith("R") || status.startsWith("C"))
      rows.push({ status, from: parts[1], to: parts[2] });
    else rows.push({ status, from: parts[1], to: parts[1] });
  }
  return rows;
}

function diffText(pin, file) {
  return run(["diff", "--unified=0", pin, "--", file], true).stdout ?? "";
}

function normalizeDirection(line) {
  return line
    .replace(/\btext-(start|end|left|right)\b/g, "DIR")
    .replace(/\bjustify-(start|end|left|right)\b/g, "DIR")
    .replace(/\bitems-(start|end)\b/g, "DIR")
    .replace(/\b(start|end|left|right)-/g, "DIR-")
    .replace(/-(start|end|left|right)-/g, "-DIR-")
    .replace(/\b(ps|pe|pl|pr|ms|me|ml|mr)-/g, "DIR-");
}

function isDirectionOnly(diff) {
  const removed = [];
  const added = [];
  for (const line of diff.split("\n")) {
    if (
      line.startsWith("---") ||
      line.startsWith("+++") ||
      line.startsWith("@@") ||
      line.startsWith("diff") ||
      line.startsWith("index")
    ) {
      continue;
    }
    if (line.startsWith("-")) removed.push(normalizeDirection(line.slice(1)));
    else if (line.startsWith("+")) added.push(normalizeDirection(line.slice(1)));
  }
  if (removed.length === 0 || removed.length !== added.length) return false;
  const rest = [...removed].sort().join("\n");
  return (
    rest === [...added].sort().join("\n") &&
    diff.includes("DIR") === false &&
    /start|end|ps-|pe-|text-start|text-end/.test(diff)
  );
}

function reasonFor(file, kind, diff) {
  if (NOTES[file]) return { why: NOTES[file][0], lives: NOTES[file][1] };
  if (
    file.startsWith("agent/") ||
    file.startsWith("components/agent/") ||
    file.startsWith("lib/agent/")
  ) {
    return {
      why: "Shopping assistant fork. Merge Eve upgrades by hand. Do not replace this tree from the template.",
      lives: "agent/, components/agent/, lib/agent/",
    };
  }
  if (kind === "renamed") {
    return {
      why: "Locale route. English URLs stay unprefixed. Arabic is /ar with dir=rtl.",
      lives: file,
    };
  }
  if (isDirectionOnly(diff)) {
    return { why: "Arabic RTL. Physical left/right CSS is logical start/end.", lives: file };
  }
  if (
    diff.includes("useT") ||
    diff.includes("@/components/i18n/t") ||
    diff.includes("localizeHref")
  ) {
    return { why: "Arabic copy or locale-prefixed links.", lives: file };
  }
  return { why: "Shirtat edit on a template file.", lives: "in this file" };
}

function groupKey(file) {
  const parts = file.split("/");
  if (parts[0] === "apps") return "apps/admin";
  if (parts[0] === "app" && parts[1] === "[locale]") return "app/[locale]";
  if (parts[0] === "app" && parts[1] === "api") return `app/api/${parts[2] ?? ""}`;
  if ((parts[0] === "lib" || parts[0] === "components") && parts[1])
    return `${parts[0]}/${parts[1]}`;
  return parts[0];
}

function table(headers, rows) {
  const head = `| ${headers.join(" | ")} |`;
  const rule = `| ${headers.map(() => "---").join(" | ")} |`;
  const body = rows.map(
    (row) => `| ${row.map((cell) => String(cell).replaceAll("|", "\\|")).join(" | ")} |`,
  );
  return [head, rule, ...body].join("\n");
}

function main() {
  const pinFile = JSON.parse(
    fs.readFileSync(path.join(ROOT, ".vercel-shop/template.json"), "utf8"),
  );
  const version = String(pinFile.version);
  const pin = `template@${version}`;
  ensureTag(pin);
  ensureTag(TARGET);
  const pinRev = run(["rev-parse", `${pin}^{}`]).stdout.trim();
  const upstream = new Set(
    run(["diff", "--name-only", pin, TARGET]).stdout.split("\n").filter(Boolean),
  );
  const rows = parseStatus(pin);
  const modified = [];
  const renamed = [];
  const removed = [];
  const added = [];

  for (const row of rows) {
    const code = row.status[0];
    if (code === "M") modified.push(row);
    else if (code === "R" || code === "C") renamed.push(row);
    else if (code === "D") removed.push(row);
    else if (code === "A") added.push(row.to);
  }
  for (const file of run(["ls-files", "--others", "--exclude-standard"]).stdout.split("\n")) {
    if (file && file !== "docs/CUSTOMIZATIONS.md") added.push(file);
  }

  const matched = MOVED.filter(([file]) => blob(pin, file) && blob(pin, file) === workBlob(file));
  const modifiedRows = modified
    .map((row) => {
      const note = reasonFor(row.to, "modified", diffText(pin, row.to));
      const overlap = upstream.has(row.to) ? "yes" : "";
      return [row.to, overlap, note.why, note.lives];
    })
    .sort((a, b) => a[0].localeCompare(b[0]));

  const renamedRows = renamed
    .map((row) => {
      const overlap = upstream.has(row.from) ? "yes" : "";
      return [row.from, row.to, overlap, "Locale route. English stays unprefixed. Arabic is /ar."];
    })
    .sort((a, b) => a[0].localeCompare(b[0]));

  const removedRows = removed
    .map((row) => {
      const locale = row.from.startsWith("app/") ? `app/[locale]/${row.from.slice(4)}` : null;
      const lives = locale && workBlob(locale) ? locale : "removed";
      const overlap = upstream.has(row.from) ? "yes" : "";
      return [
        row.from,
        overlap,
        lives === "removed" ? "Removed from the template path." : `Replaced by ${lives}.`,
        lives,
      ];
    })
    .sort((a, b) => a[0].localeCompare(b[0]));

  const groups = new Map();
  for (const file of added) groups.set(groupKey(file), (groups.get(groupKey(file)) ?? 0) + 1);
  const groupRows = [...groups.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const doc = [
    "# Shirtat customizations",
    "",
    `Shirtat is the Vercel Shop template at \`${pin}\` (\`${pinRev}\`) plus the files below. Regenerate this document with \`node scripts/customizations.mjs\`.`,
    "",
    "A template file is modified when its contents differ from the pin at the same path. A rename or a deletion is listed on its own. Files that exist only in Shirtat are counted by directory, not listed one by one.",
    "",
    "The shopping assistant (`agent/`, `components/agent/`, `lib/agent/`) is a Shirtat-owned fork. `agent/agent.ts` keeps `experimental.workflow.retention` at `default`. Template 2026.11.3 removes that override, and chat restore breaks without it. Do not replace that tree from the template.",
    "",
    "Country and presentment currency live in `lib/commerce`. `proxy.ts` rewrites a non-US market onto an internal segment, and `lib/collections/server.ts` loads that market. A template sync should not rewrite those files beyond the template change itself.",
    "",
    "The column `12.1` is `yes` when `template@2026.12.1` changes that path relative to the pin. It is blank when the pin is that release.",
    "",
    "## Counts",
    "",
    `- Modified template files: ${modified.length}`,
    `- Renamed template files: ${renamed.length}`,
    `- Removed template files: ${removed.length}`,
    `- Shirtat-only files: ${added.length}`,
    "",
    "## Back on the pin",
    "",
    "These template files match the pin again. The behavior lives in a Shirtat module.",
    "",
    table(
      ["Template file", "Shirtat module"],
      matched.map(([file, lives]) => [`\`${file}\``, `\`${lives}\``]),
    ),
    "",
    "Redirects called from `next.config.ts` live in `lib/shirtat/redirects.ts`. Arabic type and motion live in `app/shirtat.css`, imported by `app/globals.css`.",
    "",
    "## Modified template files",
    "",
    table(
      ["File", "12.1", "Why", "Where the logic lives"],
      modifiedRows.map(([file, overlap, why, lives]) => [
        `\`${file}\``,
        overlap,
        why,
        lives.startsWith("in ") ? lives : `\`${lives}\``,
      ]),
    ),
    "",
    "## Renamed template files",
    "",
    table(
      ["Template path", "Shirtat path", "12.1", "Why"],
      renamedRows.map(([from, to, overlap, why]) => [`\`${from}\``, `\`${to}\``, overlap, why]),
    ),
    "",
    "## Removed template files",
    "",
    table(
      ["Template path", "12.1", "Why", "Where it went"],
      removedRows.map(([file, overlap, why, lives]) => [
        `\`${file}\``,
        overlap,
        why,
        lives === "removed" ? lives : `\`${lives}\``,
      ]),
    ),
    "",
    "## Shirtat-only files",
    "",
    table(
      ["Directory", "Files"],
      groupRows.map(([dir, count]) => [`\`${dir}\``, count]),
    ),
    "",
    "`lib/shirtat/` holds behavior that used to sit inside template files. `apps/admin` is the owner admin and is not part of the storefront template.",
    "",
  ].join("\n");

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, doc);
  process.stdout.write(
    `Wrote ${path.relative(ROOT, OUT)} — modified ${modified.length}, renamed ${renamed.length}, removed ${removed.length}, shirtat-only ${added.length}, back on the pin ${matched.length}\n`,
  );
}

main();
