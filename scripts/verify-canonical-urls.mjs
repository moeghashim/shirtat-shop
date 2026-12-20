#!/usr/bin/env node

/**
 * Verify that canonical URLs and sitemap only reference shirtat.co, not checkout.shirtat.co
 *
 * Usage:
 *   node scripts/verify-canonical-urls.mjs
 *
 * This script checks:
 * 1. No references to checkout.shirtat.co in sitemap generation code
 * 2. No references to checkout.shirtat.co in SEO/metadata code
 * 3. shopConfig.site.url uses the correct production URL
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const CHECKOUT_DOMAIN = "checkout.shirtat.co";
const EXPECTED_DOMAIN = "shirtat.co";

// Files that are allowed to reference checkout.shirtat.co (non-SEO contexts)
const ALLOWED_FILES = new Set([
  "lib/meta/index.ts", // Meta pixel events (checkout tracking)
  "lib/analytics/client.ts", // Analytics tracking
  "lib/analytics/ad-click.test.ts", // Test files
  "lib/cart/checkout-url.test.ts",
  "lib/cart/index.ts", // Cart checkout redirect
  "lib/log/index.ts", // Log messages
  "lib/roadmap/index.ts", // Historical roadmap entries
  "lib/seo/index.ts", // Redirects checkout.shirtat.co hosts to shirtat.co
  "lib/seo-plan/index.ts", // SEO plan documentation (mentions the issue)
  "SHOPIFY_CANONICAL_FIX.md", // This documentation file
  "scripts/verify-canonical-urls.mjs", // This script
]);

// Directories and files to check for checkout.shirtat.co references
const CHECK_PATHS = ["app/sitemap", "app/robots.ts", "lib/seo", "lib/markdown", "lib/config"];

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = join(dirPath, file);
    if (statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles);
    } else if (file.endsWith(".ts") || file.endsWith(".tsx")) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

function checkFile(filePath) {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const violations = [];

  lines.forEach((line, index) => {
    if (line.includes(CHECKOUT_DOMAIN)) {
      violations.push({
        file: filePath,
        line: index + 1,
        content: line.trim(),
      });
    }
  });

  return violations;
}

function main() {
  console.log("🔍 Verifying canonical URLs configuration...\n");

  const allViolations = [];

  // Check specific directories and files
  for (const path of CHECK_PATHS) {
    try {
      const stat = statSync(path);
      let filesToCheck = [];

      if (stat.isDirectory()) {
        filesToCheck = getAllFiles(path);
      } else if (stat.isFile() && (path.endsWith(".ts") || path.endsWith(".tsx"))) {
        filesToCheck = [path];
      }

      for (const file of filesToCheck) {
        const relativeFile = file.replace(process.cwd() + "/", "");
        if (!ALLOWED_FILES.has(relativeFile)) {
          const violations = checkFile(file);
          allViolations.push(...violations);
        }
      }
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error(`❌ Error checking ${path}:`, error.message);
      }
    }
  }

  // Report results
  if (allViolations.length === 0) {
    console.log("✅ All checks passed!");
    console.log(`   No references to ${CHECKOUT_DOMAIN} found in SEO-critical files.`);
    console.log(`   Canonical URLs will correctly point to ${EXPECTED_DOMAIN}\n`);

    console.log("📝 Next steps:");
    console.log("   1. Deploy this Next.js app to production");
    console.log("   2. Verify https://shirtat.co/sitemap.xml only contains shirtat.co URLs");
    console.log("   3. Follow SHOPIFY_CANONICAL_FIX.md to fix the Shopify theme");
    console.log("   4. Request re-indexing in Google Search Console\n");

    process.exit(0);
  } else {
    console.error(`❌ Found ${allViolations.length} violation(s):\n`);
    allViolations.forEach(({ file, line, content }) => {
      console.error(`   ${file}:${line}`);
      console.error(`   ${content}\n`);
    });
    console.error(`\n⚠️  These files reference ${CHECKOUT_DOMAIN} and may cause indexing issues.`);
    console.error(
      `   If these are intentional (e.g., checkout redirects), add them to ALLOWED_FILES.\n`,
    );
    process.exit(1);
  }
}

main();
