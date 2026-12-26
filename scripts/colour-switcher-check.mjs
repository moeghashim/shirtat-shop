#!/usr/bin/env node
/**
 * Clicks every colour swatch on English and Arabic product pages and asserts that the URL
 * Color param, selected colour label, main product image, and add-to-cart variant all match.
 *
 *   node scripts/colour-switcher-check.mjs --handles khayn-yalli-bshaghghel-mokho-t-shirt,qassir-al-amal-ibn-al-wardi-t-shirt
 *   node scripts/colour-switcher-check.mjs --all --locales en,ar
 *   node scripts/colour-switcher-check.mjs --handles sa-ateer-yawman-t-shirt --origin https://shirtat.co
 *
 * Reads the Storefront API token from the environment (SHOPIFY_STORE_DOMAIN and
 * SHOPIFY_STOREFRONT_ACCESS_TOKEN, or the NEXT_PUBLIC_ names). Never prints tokens.
 * Without those credentials the colour list, variant ids, and images come from the
 * product page's Shopify payload. --all still needs the Storefront API.
 * Playwright is imported from "playwright", or from PLAYWRIGHT_MODULE when CI installs it aside.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const COLOR_AR = {
  "Army Green with Khaki Camo": "أخضر عسكري بنقشة كاكي",
  "Athletic Heather": "رمادي مُبرقش",
  Apricot: "مشمشي",
  Black: "أسود",
  "Coffee with Khaki Camo": "بنّي قهوة بنقشة كاكي",
  Cream: "كريمي",
  "Cream Apricot": "مشمشي كريمي",
  "Dark Chocolate": "بني داكن",
  "Flower Gray": "رمادي زهري",
  Heather: "رمادي مُبرقش",
  "Light Blue": "أزرق فاتح",
  "Light Gray": "رمادي فاتح",
  Maroon: "عنابي",
  "Mild Apricot": "مشمشي هادئ",
  Natural: "طبيعي",
  Navy: "كحلي",
  "Oat Gray": "رمادي شوفاني",
  Olive: "زيتي",
  Sand: "رملي",
  "Sand Dune": "رملي",
  "Sky Blue": "أزرق سماوي",
  "Soft Cream": "كريمي",
  "Sport Grey": "رمادي فاتح",
  Stone: "حجري",
  White: "أبيض",
  "White paper": "ورق أبيض",
};

const FIXTURES = [
  "khayn-yalli-bshaghghel-mokho-t-shirt",
  "qassir-al-amal-ibn-al-wardi-t-shirt",
  "sa-ateer-yawman-t-shirt",
];

function arg(name, fallback = "") {
  const index = process.argv.indexOf(name);
  if (index === -1) return fallback;
  return process.argv[index + 1] ?? "";
}

function hasFlag(name) {
  return process.argv.includes(name);
}

function loadEnvFile(file) {
  if (!file || !existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [key, ...rest] = trimmed.split("=");
    const value = rest
      .join("=")
      .trim()
      .replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function envValue(...names) {
  for (const name of names) {
    const value = process.env[name];
    if (value) return value;
  }
  return "";
}

function basename(url) {
  if (!url) return "";
  const path = new URL(url, "https://shirtat.co").pathname;
  return decodeURIComponent(path.split("/").pop() ?? "");
}

function extractImgUrl(src) {
  if (!src) return "";
  if (src.includes("/_next/image")) {
    const raw = new URL(src, "https://shirtat.co").searchParams.get("url") ?? "";
    return decodeURIComponent(raw);
  }
  return src;
}

async function storefront(query, variables) {
  const domain = envValue("SHOPIFY_STORE_DOMAIN", "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN");
  const token = envValue(
    "SHOPIFY_STOREFRONT_ACCESS_TOKEN",
    "NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN",
  );
  if (!domain || !token) {
    console.error(
      "Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_ACCESS_TOKEN (the public Storefront API credentials).",
    );
    process.exit(1);
  }
  const version = envValue("SHOPIFY_API_VERSION") || "2026-10";
  const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (!response.ok || json.errors?.length) {
    const message = json.errors?.[0]?.message ?? `Storefront request failed (${response.status})`;
    throw new Error(message);
  }
  return json.data;
}

const PRODUCT_FIELDS = `
  handle
  title
  options { name optionValues { name } }
  variants(first: 100) {
    nodes {
      id
      selectedOptions { name value }
      image { url }
    }
  }
`;

function hasStorefrontCredentials() {
  return Boolean(
    envValue("SHOPIFY_STORE_DOMAIN", "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN") &&
    envValue("SHOPIFY_STOREFRONT_ACCESS_TOKEN", "NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN"),
  );
}

/** Variant ids and images are in the server-rendered product payload when the API token is absent. */
function catalogFromPage(html, handle) {
  const text = html.replace(/\\"/g, '"');
  const variants = {};
  const images = {};
  const colors = [];
  const sizes = [];
  const re =
    /"name":"Size","value":"([^"]+)"\}\s*,\s*\{"name":"Color","value":"([^"]+)"\}|"name":"Color","value":"([^"]+)"\}\s*,\s*\{"name":"Size","value":"([^"]+)"\}/g;
  let match;
  while ((match = re.exec(text))) {
    const size = match[1] || match[4] || "";
    const color = match[2] || match[3] || "";
    const window = text.slice(Math.max(0, match.index - 1600), match.index);
    const id = [...window.matchAll(/gid:\/\/shopify\/ProductVariant\/\d+/g)].at(-1)?.[0];
    if (!id || !color) continue;
    const afterId = window.slice(window.lastIndexOf(id));
    const image = [
      ...afterId.matchAll(/https:\/\/cdn\.shopify\.com\/[^"\\]+\.(?:jpg|jpeg|png|webp)/g),
    ].at(-1)?.[0];
    if (!image) continue;
    variants[`${color}\n${size}`] = id;
    images[color] = image;
    if (!colors.includes(color)) colors.push(color);
    if (size && !sizes.includes(size)) sizes.push(size);
  }
  return { colors, handle, images, sizes, title: handle, variants };
}

function shapeProduct(node) {
  const colorOption = node.options.find((option) => /colou?r/i.test(option.name));
  const sizeOption = node.options.find((option) => option.name.toLowerCase() === "size");
  if (!colorOption) return null;
  const variants = {};
  const images = {};
  for (const variant of node.variants.nodes) {
    const color = variant.selectedOptions.find((option) => /colou?r/i.test(option.name))?.value;
    const size =
      variant.selectedOptions.find((option) => option.name.toLowerCase() === "size")?.value ?? "";
    if (!color) continue;
    variants[`${color}\n${size}`] = variant.id;
    if (variant.image?.url && !images[color]) images[color] = variant.image.url;
  }
  return {
    colors: colorOption.optionValues.map((value) => value.name),
    handle: node.handle,
    images,
    sizes: sizeOption ? sizeOption.optionValues.map((value) => value.name) : [],
    title: node.title,
    variants,
  };
}

async function fetchCatalog(handles, allActive) {
  const products = [];
  if (allActive) {
    let cursor = null;
    for (let page = 0; page < 20; page++) {
      const data = await storefront(
        `query($cursor: String) {
          products(first: 50, after: $cursor) {
            pageInfo { hasNextPage endCursor }
            nodes { ${PRODUCT_FIELDS} }
          }
        }`,
        { cursor },
      );
      products.push(...data.products.nodes);
      if (!data.products.pageInfo.hasNextPage) break;
      cursor = data.products.pageInfo.endCursor;
    }
  } else {
    const query = handles.map((handle) => `handle:${handle}`).join(" OR ");
    const data = await storefront(
      `query($query: String!) { products(first: 50, query: $query) { nodes { ${PRODUCT_FIELDS} } } }`,
      { query },
    );
    products.push(...data.products.nodes);
  }
  return products.map(shapeProduct).filter(Boolean);
}

function productUrl(origin, handle, locale) {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return `${origin}${prefix}/products/${handle}`;
}

function colorAliases(color) {
  return COLOR_AR[color] ? [color, COLOR_AR[color]] : [color];
}

function urlColor(href) {
  const params = new URL(href).searchParams;
  for (const [key, value] of params) {
    if (key.toLowerCase() === "color" || key.toLowerCase() === "colour") return value;
  }
  return "";
}

async function colorGroup(page) {
  const named = page.getByRole("radiogroup", { name: /Color|Colour|اللون/i });
  if ((await named.count()) > 0) return named.first();
  return page.getByRole("radiogroup").first();
}

async function clickColor(page, color) {
  const group = await colorGroup(page);
  await group.waitFor({ state: "visible", timeout: 15000 });
  let radio = group.locator(`[role="radio"][title="${color.replaceAll('"', '\\"')}"]`);
  if ((await radio.count()) === 0 && COLOR_AR[color]) {
    radio = group.locator(`[role="radio"][title="${COLOR_AR[color]}"]`);
  }
  if ((await radio.count()) === 0) {
    const pattern = new RegExp(
      colorAliases(color)
        .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|"),
      "i",
    );
    radio = group.getByRole("radio", { name: pattern });
  }
  await radio.first().click();
}

async function heroImageUrl(page) {
  const img = page.locator('[data-slot="pdp-gallery"] button.cursor-zoom-in img').first();
  await img.waitFor({ state: "visible", timeout: 10000 });
  return extractImgUrl((await img.getAttribute("src")) ?? "");
}

async function selectedColorLabel(page) {
  const loc = page.locator("p").filter({ hasText: /^(Color|Colour|اللون):\s*\S/i });
  try {
    await loc.first().waitFor({ state: "visible", timeout: 8000 });
  } catch {
    return "";
  }
  const text = (await loc.first().innerText()).replace(/\s+/g, " ").trim();
  return text.replace(/^(Color|Colour|اللون):\s*/i, "").trim();
}

async function currentSize(page, fallback) {
  const fromUrl = urlParam(page.url(), "size");
  if (fromUrl) return fromUrl;
  const group = page.locator("p").filter({ hasText: /^(Size|المقاس):/i });
  if ((await group.count()) > 0) {
    const text = await group.first().innerText();
    const match = text.match(/(?:Size|المقاس):\s*(\S+)/);
    if (match?.[1]) return match[1];
  }
  return fallback;
}

function urlParam(href, name) {
  for (const [key, value] of new URL(href).searchParams) {
    if (key.toLowerCase() === name) return value;
  }
  return "";
}

async function merchandiseId(page) {
  const loc = page.locator('input[name="merchandiseId"]');
  if ((await loc.count()) === 0) return "";
  return (await loc.first().inputValue()) || (await loc.first().getAttribute("value")) || "";
}

function sameImage(expected, actual) {
  if (!expected || !actual) return false;
  const expectedBase = basename(expected);
  const actualBase = basename(actual);
  if (!expectedBase || !actualBase) return false;
  return (
    expectedBase === actualBase ||
    actualBase.includes(expectedBase) ||
    expectedBase.includes(actualBase)
  );
}

async function checkProduct(page, product, locale, shotDir) {
  const results = [];
  const url = productUrl(process.env.COLOUR_CHECK_ORIGIN, product.handle, locale);
  try {
    await page.goto(url, { timeout: 30000, waitUntil: "domcontentloaded" });
    if (product.colors.length === 0) {
      Object.assign(product, catalogFromPage(await page.content(), product.handle));
    }
    await (await colorGroup(page)).waitFor({ state: "visible", timeout: 20000 });
    await page.waitForTimeout(500);
  } catch (error) {
    return [
      {
        color: "*",
        failures: [`page load: ${error instanceof Error ? error.message : String(error)}`],
        handle: product.handle,
        locale,
        pass: false,
        url: page.url(),
      },
    ];
  }
  if (product.colors.length === 0) {
    return [
      {
        color: "*",
        failures: ["no colour variants in the catalog or on the page"],
        handle: product.handle,
        locale,
        pass: false,
        url: page.url(),
      },
    ];
  }
  for (const color of product.colors) {
    const row = { color, failures: [], handle: product.handle, locale, pass: true };
    try {
      await clickColor(page, color);
      await page.waitForTimeout(700);
      const gotColor = urlColor(page.url());
      if (gotColor.toLowerCase() !== color.toLowerCase()) {
        row.failures.push(
          `URL Color param is ${JSON.stringify(gotColor)}, expected ${JSON.stringify(color)} (${page.url()})`,
        );
      }
      const label = await selectedColorLabel(page);
      const aliases = new Set(colorAliases(color).map((name) => name.toLowerCase()));
      if (!aliases.has(label.toLowerCase())) {
        row.failures.push(
          `selected label is ${JSON.stringify(label)}, expected one of ${[...aliases].sort().join(", ")}`,
        );
      }
      const size = await currentSize(page, product.sizes[0] ?? "");
      const expectedVid = product.variants[`${color}\n${size}`] ?? product.variants[`${color}\n`];
      const gotVid = await merchandiseId(page);
      row.expectedVariant = expectedVid ?? "";
      row.merchandiseId = gotVid;
      row.size = size;
      if (!expectedVid)
        row.failures.push(
          `no catalog variant for ${JSON.stringify(color)} / ${JSON.stringify(size)}`,
        );
      else if (gotVid !== expectedVid) {
        row.failures.push(
          `add-to-cart merchandiseId is ${JSON.stringify(gotVid)}, expected ${JSON.stringify(expectedVid)}`,
        );
      }
      const expectedImg = product.images[color];
      row.expectedImage = expectedImg ?? "";
      const hero = await heroImageUrl(page);
      row.heroImage = basename(hero);
      if (!expectedImg) {
        row.failures.push("variant has no image in Shopify — colour cannot change the gallery");
      } else if (!sameImage(expectedImg, hero)) {
        row.failures.push(
          `main image is ${basename(hero) || "(none)"}, expected ${basename(expectedImg)}`,
        );
      }
      if (shotDir) {
        const slug = color
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const path = `${shotDir}/${product.handle}_${locale}_${slug}.png`;
        await page.screenshot({ path });
        row.screenshot = path;
      }
    } catch (error) {
      row.failures.push(error instanceof Error ? `${error.name}: ${error.message}` : String(error));
    }
    row.pass = row.failures.length === 0;
    row.url = page.url();
    results.push(row);
  }
  return results;
}

async function loadPlaywright() {
  const spec = process.env.PLAYWRIGHT_MODULE
    ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
    : "playwright";
  const loaded = await import(spec);
  return loaded.chromium ? loaded : loaded.default;
}

async function main() {
  loadEnvFile(arg("--env-file"));
  const all = hasFlag("--all");
  const handles = (arg("--handles") || (all ? "" : FIXTURES.join(",")))
    .split(",")
    .map((handle) => handle.trim())
    .filter(Boolean);
  if (!all && handles.length === 0) {
    console.error("Pass --handles or --all");
    process.exit(1);
  }
  const locales = (arg("--locales", "en,ar") || "en,ar")
    .split(",")
    .map((locale) => locale.trim())
    .filter(Boolean);
  const origin = (
    arg("--origin") ||
    envValue("COLOUR_CHECK_ORIGIN") ||
    "https://shirtat.co"
  ).replace(/\/$/, "");
  process.env.COLOUR_CHECK_ORIGIN = origin;
  const outDir = arg("--out", "colour-switcher-report");
  mkdirSync(outDir, { recursive: true });
  const shotDir = hasFlag("--screenshots") ? `${outDir}/screenshots` : "";
  if (shotDir) mkdirSync(shotDir, { recursive: true });

  const useApi = hasStorefrontCredentials();
  if (!useApi && all) {
    console.error(
      "Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_STOREFRONT_ACCESS_TOKEN. --all needs the Storefront API.",
    );
    process.exit(1);
  }
  const products = useApi
    ? await fetchCatalog(handles, all)
    : handles.map((handle) => ({
        colors: [],
        handle,
        images: {},
        sizes: [],
        title: handle,
        variants: {},
      }));
  if (!useApi) {
    console.log("Catalog source: product page (no Storefront API token).");
  }
  if (useApi && !all) {
    const found = new Set(products.map((product) => product.handle));
    const missing = handles.filter((handle) => !found.has(handle));
    if (missing.length) console.error(`ERROR: products not found: ${missing.join(", ")}`);
  }

  const { chromium } = await loadPlaywright();
  const bypass = envValue("VERCEL_AUTOMATION_BYPASS_SECRET", "VERCEL_PROTECTION_BYPASS");
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
    headless: true,
  });
  const context = await browser.newContext({
    extraHTTPHeaders: bypass ? { "x-vercel-protection-bypass": bypass } : {},
    locale: "en-GB",
    viewport: { height: 900, width: 1280 },
  });
  const page = await context.newPage();
  const results = [];
  for (const product of products) {
    if (product.colors.length > 0 && product.colors.length < 2) {
      console.log(`SKIP ${product.handle} (only ${product.colors.length} colour)`);
      continue;
    }
    for (const locale of locales) {
      const rows = await checkProduct(page, product, locale, shotDir);
      const colours = product.colors.join(", ");
      console.log(`CHECK ${product.handle} [${locale}] colours=${colours}`);
      results.push(...rows);
    }
  }
  await browser.close();

  const passed = results.filter((row) => row.pass).length;
  const failed = results.filter((row) => !row.pass);
  console.log();
  console.log(`RESULT ${passed}/${results.length} checks passed`);
  const groups = new Map();
  for (const row of results) {
    const key = `${row.handle} / ${row.color}`;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  for (const [key, rows] of groups) {
    console.log(
      `  ${key}: ${rows.map((row) => `${row.pass ? "PASS" : "FAIL"}[${row.locale}]`).join(", ")}`,
    );
    for (const row of rows) {
      for (const failure of row.failures) console.log(`    - ${row.locale}: ${failure}`);
    }
  }
  const reportPath = arg("--json") || `${outDir}/colour-switcher-report.json`;
  writeFileSync(reportPath, JSON.stringify({ passed, results, total: results.length }, null, 2));
  console.log(`Wrote ${reportPath}`);
  process.exit(failed.length || (results.length === 0 && handles.length > 0) ? 1 : 0);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
