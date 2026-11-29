#!/usr/bin/env node
/**
 * Picks the shirtat-shop preview for the colour-switcher job.
 *
 * Vercel does not create GitHub deployments for this repo. It posts a commit status
 * named "Vercel – shirtat-shop" whose target is the dashboard, and the storefront
 * preview URL is on the Vercel pull-request comment for that same deployment.
 * shirtat-admin is ignored. A protected preview without the automation bypass secret
 * falls back to https://shirtat.co.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";

const FIXTURES =
  "khayn-yalli-bshaghghel-mokho-t-shirt,qassir-al-amal-ibn-al-wardi-t-shirt,sa-ateer-yawman-t-shirt";
const PRODUCTION = "https://shirtat.co";

function gh(path) {
  return JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8" }));
}

function output(base, handles) {
  const file = process.env.GITHUB_OUTPUT;
  const body = `base=${base.replace(/\/$/, "")}\nhandles=${handles}\n`;
  if (file) appendFileSync(file, body);
  else process.stdout.write(body);
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function shopStatus(repo, sha) {
  const data = gh(`repos/${repo}/commits/${sha}/status`);
  return (data.statuses ?? []).find((status) => {
    const context = status.context ?? "";
    return context.includes("shirtat-shop") && !context.includes("shirtat-admin");
  });
}

function previewFromComments(repo, pr, targetUrl) {
  const comments = gh(`repos/${repo}/issues/${pr}/comments?per_page=100`);
  const list = Array.isArray(comments) ? comments : [];
  for (const comment of list.reverse()) {
    if (comment.user?.login !== "vercel[bot]") continue;
    const match = comment.body?.match(/\[vc\]:[^\n]*:([A-Za-z0-9+/=]+)/);
    if (!match) continue;
    let payload;
    try {
      payload = JSON.parse(Buffer.from(match[1], "base64").toString("utf8"));
    } catch {
      continue;
    }
    const shop = (payload.projects ?? []).find((project) => project.name === "shirtat-shop");
    if (!shop?.previewUrl) continue;
    if (targetUrl && shop.inspectorUrl && shop.inspectorUrl !== targetUrl) continue;
    return shop.previewUrl.startsWith("http") ? shop.previewUrl : `https://${shop.previewUrl}`;
  }
  return "";
}

function aliasFrom(targetUrl, branch) {
  const parts = new URL(targetUrl).pathname.split("/").filter(Boolean);
  if (parts[1] !== "shirtat-shop" || !parts[0] || !branch) return "";
  const slug = branch
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  let host = `shirtat-shop-git-${slug}-${parts[0]}`;
  if (host.length > 63) host = host.slice(0, 63).replace(/-+$/g, "");
  return `https://${host}.vercel.app`;
}

async function storefrontOpen(url) {
  const headers = {};
  if (process.env.VERCEL_AUTOMATION_BYPASS_SECRET) {
    headers["x-vercel-protection-bypass"] = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  }
  const response = await fetch(
    `${url.replace(/\/$/, "")}/products/qassir-al-amal-ibn-al-wardi-t-shirt`,
    {
      headers,
      redirect: "manual",
    },
  );
  const location = response.headers.get("location") ?? "";
  if (location.includes("vercel.com")) return false;
  if (response.status === 401 || response.status === 403) return false;
  return response.status >= 200 && response.status < 400;
}

async function reachable(url) {
  const host = new URL(url).hostname;
  if (host === "shirtat.co" || host === "www.shirtat.co") return url;
  const open = await storefrontOpen(url);
  if (open) return url;
  if (!process.env.VERCEL_AUTOMATION_BYPASS_SECRET) {
    console.log(
      `Preview ${url} is behind Vercel Deployment Protection and VERCEL_AUTOMATION_BYPASS_SECRET is not set. Checking ${PRODUCTION} instead.`,
    );
    return PRODUCTION;
  }
  console.error(`VERCEL_AUTOMATION_BYPASS_SECRET did not open ${url}.`);
  process.exit(1);
}

async function resolvePreview() {
  const repo = process.env.REPO;
  const sha = process.env.HEAD_SHA;
  const branch = process.env.HEAD_REF;
  const pr = process.env.PR_NUMBER;
  for (let attempt = 1; attempt <= 40; attempt++) {
    const status = shopStatus(repo, sha);
    if (status?.state === "failure" || status?.state === "error") {
      console.error(`shirtat-shop deployment ${status.state}: ${status.description ?? ""}`);
      process.exit(1);
    }
    if (status?.state === "success" && status.target_url) {
      const fromComment = pr ? previewFromComments(repo, pr, status.target_url) : "";
      const base = (fromComment || aliasFrom(status.target_url, branch)).replace(/\/$/, "");
      if (!base || base.includes("shirtat-admin")) {
        console.error("Could not resolve a shirtat-shop preview URL.");
        process.exit(1);
      }
      console.log(`shirtat-shop preview: ${base}`);
      return reachable(base);
    }
    console.log(`Waiting for the shirtat-shop Vercel status on ${sha} (${attempt}/40).`);
    sleep(15_000);
  }
  console.error(`No successful shirtat-shop deployment for ${sha}.`);
  process.exit(1);
}

const event = process.env.GITHUB_EVENT_NAME;
if (event === "workflow_dispatch") {
  output(process.env.INPUT_URL || PRODUCTION, process.env.INPUT_HANDLES || FIXTURES);
} else if (event === "deployment_status") {
  const url = process.env.DEPLOYMENT_URL ?? "";
  if (!url || url.includes("shirtat-admin")) {
    console.error("This deployment is not the shirtat-shop storefront.");
    process.exit(1);
  }
  output(await reachable(url), FIXTURES);
} else {
  output(await resolvePreview(), FIXTURES);
}
