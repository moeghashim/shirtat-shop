#!/usr/bin/env node
/**
 * Classify a vercel/shop template release against this storefront.
 *
 *   node scripts/upstream-diff.mjs [--target template@2026.11.4] [--apply] [--json]
 *
 * The pin is version and commit in .vercel-shop/template.json. --apply writes
 * clean files on the current branch and refuses to run on main. It does not
 * commit, and it never writes the pin file.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.cwd();
const UPSTREAM = "https://github.com/vercel/shop.git";
const PIN_FILE = ".vercel-shop/template.json";

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const json = args.includes("--json");
const targetArg = valueOf("--target");

function valueOf(flag) {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1] : undefined;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function run(command, commandArgs, { allowFail = false, encoding = "utf8" } = {}) {
  const result = spawnSync(command, commandArgs, {
    cwd: ROOT,
    encoding,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (!allowFail && result.status !== 0) {
    const detail = `${result.stderr || ""}${result.stdout || ""}`.trim();
    throw new Error(`${command} ${commandArgs.join(" ")} failed${detail ? `: ${detail}` : ""}`);
  }
  return result;
}

function git(commandArgs, options) {
  return run("git", commandArgs, options).stdout ?? "";
}

function blob(rev, file) {
  const result = run("git", ["rev-parse", "--verify", "--quiet", `${rev}:${file}`], {
    allowFail: true,
  });
  if (result.status !== 0) return null;
  return result.stdout.trim();
}

function parseVersion(value) {
  const version = String(value).replace(/^template@/, "");
  if (!/^\d+\.\d+\.\d+$/.test(version)) return null;
  return version;
}

function compareVersions(left, right) {
  const a = left.split(".").map(Number);
  const b = right.split(".").map(Number);
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] - b[index];
  }
  return 0;
}

function readPin() {
  const raw = fs.readFileSync(path.join(ROOT, PIN_FILE), "utf8");
  const pin = JSON.parse(raw);
  const version = parseVersion(pin.version);
  if (!version) fail(`${PIN_FILE} has no YYYY.M.N version.`);
  return { commit: typeof pin.commit === "string" ? pin.commit : null, version };
}

function ensureTag(tag) {
  const local = run("git", ["rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{}`], {
    allowFail: true,
  });
  const peeled = local.status === 0 ? local.stdout.trim() : "";
  if (peeled) return peeled;
  const fetched = run("git", ["fetch", "--no-tags", UPSTREAM, `refs/tags/${tag}:refs/tags/${tag}`]);
  if (fetched.status !== 0) fail(`Could not fetch ${tag} from ${UPSTREAM}.`);
  return git(["rev-parse", `${tag}^{}`]).trim();
}

function latestRelease() {
  const response = run(
    "curl",
    ["-fsSL", "--retry", "3", "https://api.github.com/repos/vercel/shop/releases?per_page=100"],
    { allowFail: true },
  );
  if (response.status === 0 && response.stdout) {
    const releases = JSON.parse(response.stdout);
    const versions = releases
      .filter((release) => release.prerelease !== true && parseVersion(release.tag_name))
      .map((release) => parseVersion(release.tag_name));
    if (versions.length > 0) {
      versions.sort(compareVersions);
      return versions.at(-1);
    }
  }
  const remote = git(["ls-remote", "--tags", UPSTREAM, "refs/tags/template@*"]);
  const versions = remote
    .split("\n")
    .map((line) => line.split("refs/tags/")[1])
    .filter((tag) => tag && !tag.endsWith("^{}") && parseVersion(tag))
    .map((tag) => parseVersion(tag));
  if (versions.length === 0) fail("Could not list template@ releases on vercel/shop.");
  versions.sort(compareVersions);
  return versions.at(-1);
}

function releaseNotes(fromVersion, toVersion) {
  const response = run(
    "curl",
    ["-fsSL", "--retry", "3", "https://api.github.com/repos/vercel/shop/releases?per_page=100"],
    { allowFail: true },
  );
  if (response.status !== 0 || !response.stdout) return [];
  const releases = JSON.parse(response.stdout);
  return releases
    .map((release) => ({
      body: typeof release.body === "string" ? release.body.trim() : "",
      version: parseVersion(release.tag_name),
    }))
    .filter(
      (release) =>
        release.version &&
        compareVersions(release.version, fromVersion) > 0 &&
        compareVersions(release.version, toVersion) <= 0,
    )
    .sort((left, right) => compareVersions(left.version, right.version));
}

function parseNameStatus(from, to) {
  const text = git(["diff", "--name-status", "--find-renames", from, to]);
  const entries = [];
  for (const line of text.split("\n")) {
    if (!line) continue;
    const parts = line.split("\t");
    const status = parts[0];
    const code = status[0];
    if (code === "R" || code === "C") {
      entries.push({ code, newPath: parts[2], oldPath: parts[1], status });
    } else {
      entries.push({ code, newPath: parts[1], oldPath: parts[1], status });
    }
  }
  return entries;
}

function renameMap(pinRev) {
  const map = new Map();
  for (const entry of parseNameStatus(pinRev, "HEAD")) {
    if (entry.code === "R") map.set(entry.oldPath, entry.newPath);
  }
  return map;
}

function fileText(rev, file) {
  const result = run("git", ["show", `${rev}:${file}`], { allowFail: true, encoding: "buffer" });
  if (result.status !== 0) return null;
  return result.stdout;
}

function isBinary(buffer) {
  if (!buffer) return false;
  return buffer.subarray(0, 8000).includes(0);
}

function threeWay(baseBuffer, oursBuffer, theirsBuffer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "upstream-diff-"));
  const base = path.join(dir, "base");
  const ours = path.join(dir, "ours");
  const theirs = path.join(dir, "theirs");
  fs.writeFileSync(base, baseBuffer);
  fs.writeFileSync(ours, oursBuffer);
  fs.writeFileSync(theirs, theirsBuffer);
  const result = run("git", ["merge-file", "-p", "--diff3", ours, base, theirs], {
    allowFail: true,
    encoding: "buffer",
  });
  fs.rmSync(dir, { recursive: true, force: true });
  return { ok: result.status === 0, output: result.stdout };
}

function modeOf(rev, file) {
  const line = git(["ls-tree", rev, "--", file]).trim();
  return line.split(/\s+/)[0] || "100644";
}

function displayPath(entry) {
  return entry.oldPath === entry.newPath ? entry.newPath : `${entry.oldPath} -> ${entry.newPath}`;
}

const DETAIL = {
  ".vercel-shop/template.json":
    "Pin file. version and commit move only after the release is fully reviewed.",
  "agent/agent.ts": "Shirtat keeps workflow retention at default so anonymous chats restore.",
  "lib/collections/server.ts":
    "Shirtat collections cache. Local-currency work also edits this file.",
  "proxy.ts": "Shirtat request boundary. Local-currency work also edits this file.",
};

function row(entry, reason, extra = {}) {
  const file = entry.newPath ?? entry.oldPath;
  const detailed =
    reason === "Shirtat has edited this file." && DETAIL[file] ? DETAIL[file] : reason;
  return {
    path: displayPath(entry),
    reason: detailed,
    status: entry.status,
    ...extra,
  };
}

function localeMove(file) {
  if (!file.startsWith("app/") || file.startsWith("app/[locale]/")) return null;
  const candidate = `app/[locale]/${file.slice("app/".length)}`;
  return blob("HEAD", candidate) ? candidate : null;
}

function classify(entry, pinRev, targetRev, moved) {
  const base = blob(pinRev, entry.oldPath);
  const theirs = entry.code === "D" ? null : blob(targetRev, entry.newPath);
  const oursOld = blob("HEAD", entry.oldPath);
  const oursNew = blob("HEAD", entry.newPath);
  const movedTo =
    moved.get(entry.oldPath) ||
    (entry.oldPath !== entry.newPath ? moved.get(entry.newPath) : null) ||
    (oursOld == null && oursNew == null ? localeMove(entry.oldPath) : null);

  if (entry.code === "A") {
    if (oursNew == null)
      return { cls: "clean", item: row(entry, "Added upstream; Shirtat has no file here.") };
    if (oursNew === theirs)
      return { cls: "clean", item: row(entry, "Already matches the target.") };
    return {
      cls: "customised",
      item: row(entry, "Shirtat already has a different file at this new path."),
    };
  }

  if (entry.code === "D") {
    if (oursOld == null) {
      return {
        cls: "removed",
        item: row(entry, movedTo ? `Moved to ${movedTo}.` : "Already absent in Shirtat.", {
          movedTo,
        }),
      };
    }
    if (base && oursOld === base) {
      return { cls: "clean", item: row(entry, "Upstream deletes it and Shirtat matches the pin.") };
    }
    return {
      cls: "customised",
      item: row(entry, "Upstream deletes it and Shirtat has edited it."),
    };
  }

  if (oursOld == null && oursNew == null) {
    return {
      cls: "removed",
      item: row(entry, movedTo ? `Moved to ${movedTo}.` : "Absent in Shirtat.", { movedTo }),
    };
  }

  if (entry.oldPath === entry.newPath) {
    if (oursOld === theirs)
      return { cls: "clean", item: row(entry, "Already matches the target.") };
    if (oursOld === base) return { cls: "clean", item: row(entry, "Shirtat matches the pin.") };
    return { cls: "customised", item: row(entry, "Shirtat has edited this file.") };
  }

  if (oursOld === base && oursNew == null) {
    return { cls: "clean", item: row(entry, "Shirtat still has the original path, unchanged.") };
  }
  if (oursNew === theirs) return { cls: "clean", item: row(entry, "Already matches the target.") };
  return { cls: "customised", item: row(entry, "Shirtat has edited this path.") };
}

function holdPin(item) {
  const pathName = item.path.split(" -> ").pop();
  return pathName === PIN_FILE;
}

function attemptClean(entry, pinRev, targetRev) {
  if (entry.code === "A") {
    const buffer = fileText(targetRev, entry.newPath);
    if (!buffer) return { ok: false };
    return {
      binary: isBinary(buffer),
      buffer,
      deletePath: null,
      mode: modeOf(targetRev, entry.newPath),
      ok: true,
      writePath: entry.newPath,
    };
  }
  if (entry.code === "D") {
    return { ok: true, deletePath: entry.oldPath, mode: null, writePath: null };
  }
  const baseBuffer = fileText(pinRev, entry.oldPath);
  const oursBuffer = fileText("HEAD", entry.oldPath) ?? baseBuffer;
  const theirsBuffer = fileText(targetRev, entry.newPath);
  if (!theirsBuffer) return { ok: false };
  if (isBinary(baseBuffer) || isBinary(oursBuffer) || isBinary(theirsBuffer)) {
    return {
      ok: true,
      binary: true,
      deletePath: entry.oldPath === entry.newPath ? null : entry.oldPath,
      mode: modeOf(targetRev, entry.newPath),
      writePath: entry.newPath,
    };
  }
  const merged = threeWay(baseBuffer, oursBuffer, theirsBuffer);
  if (!merged.ok) return { ok: false };
  return {
    ok: true,
    buffer: merged.output,
    deletePath: entry.oldPath === entry.newPath ? null : entry.oldPath,
    mode: modeOf(targetRev, entry.newPath),
    writePath: entry.newPath,
  };
}

function writeResult(result, targetRev) {
  if (result.writePath) {
    const full = path.join(ROOT, result.writePath);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    if (result.binary) {
      run("git", ["checkout", targetRev, "--", result.writePath]);
    } else if (result.buffer) {
      fs.writeFileSync(full, result.buffer);
    } else {
      throw new Error(`No merged content for ${result.writePath}.`);
    }
    if (result.mode === "100755") fs.chmodSync(full, 0o755);
  }
  if (result.deletePath && result.deletePath !== result.writePath) {
    fs.rmSync(path.join(ROOT, result.deletePath), { force: true });
  }
}

function byPath(left, right) {
  return left.path.localeCompare(right.path);
}

function linesFor(items) {
  if (items.length === 0) return ["(none)"];
  return items.map((item) => `${item.status}\t${item.path}\t${item.reason}`);
}

function summaryText(report) {
  const lines = [
    `Pinned: template@${report.pinned.version}${report.pinned.commit ? ` (${report.pinned.commit})` : ""}`,
    `Target: template@${report.target.version} (${report.target.commit})`,
    `Upstream files: ${report.counts.upstream}`,
    `  clean: ${report.counts.clean}`,
    `  customised: ${report.counts.customised}`,
    `  shirtat-only/removed: ${report.counts.removed}`,
    `  conflict: ${report.counts.conflict}`,
    `3-way apply of clean files: ${report.counts.clean} ok, ${report.counts.conflict} conflict${report.applied ? "" : " (not written)"}`,
    "",
    `Clean (${report.counts.clean})`,
    ...linesFor(report.clean),
    "",
    `Customised (${report.counts.customised})`,
    ...linesFor(report.customised),
    "",
    `shirtat-only/removed (${report.counts.removed})`,
    ...linesFor(report.removed),
    "",
    `Conflict (${report.counts.conflict})`,
    ...linesFor(report.conflicts),
  ];
  if (report.held.length > 0) {
    lines.push("", "Not applied", ...linesFor(report.held));
  }
  return lines.join("\n");
}

function currentBranch() {
  return git(["rev-parse", "--abbrev-ref", "HEAD"]).trim();
}

function main() {
  const pin = readPin();
  const targetVersion = targetArg ? parseVersion(targetArg) : latestRelease();
  if (!targetVersion) fail(`Target ${targetArg} is not a template@YYYY.M.N release.`);
  const newer = compareVersions(targetVersion, pin.version) > 0;
  const pinRev = ensureTag(`template@${pin.version}`);
  if (pin.commit && pin.commit !== pinRev) {
    console.error(
      `Warning: ${PIN_FILE} commit ${pin.commit} does not match template@${pin.version} (${pinRev}). Classification uses the tag.`,
    );
  }

  if (!newer && !targetArg) {
    const report = {
      counts: { clean: 0, conflict: 0, customised: 0, removed: 0, upstream: 0 },
      newer: false,
      pinned: { commit: pinRev, version: pin.version },
      target: { commit: pinRev, version: pin.version },
    };
    if (json) process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    else
      process.stdout.write(
        `Shirtat is on the latest template release (template@${pin.version}).\n`,
      );
    return;
  }

  const targetTag = `template@${targetVersion}`;
  const targetRev = ensureTag(targetTag);
  const moved = renameMap(pinRev);
  const upstream = parseNameStatus(pinRev, targetRev);
  const clean = [];
  const customised = [];
  const removed = [];
  const conflicts = [];
  const held = [];
  const cleanEntries = [];

  for (const entry of upstream) {
    const result = classify(entry, pinRev, targetRev, moved);
    if (holdPin(result.item) && result.cls === "clean") {
      held.push({
        ...result.item,
        reason: "Pin file. version and commit move only after the release is fully reviewed.",
      });
      continue;
    }
    if (result.cls === "clean") {
      const applied = attemptClean(entry, pinRev, targetRev);
      if (!applied.ok) {
        conflicts.push({ ...result.item, reason: "3-way merge conflict." });
        continue;
      }
      clean.push(result.item);
      cleanEntries.push({ applied, entry, item: result.item });
    } else if (result.cls === "customised") customised.push(result.item);
    else removed.push(result.item);
  }

  clean.sort(byPath);
  customised.sort(byPath);
  removed.sort(byPath);
  conflicts.sort(byPath);

  const branch = currentBranch();
  if (
    apply &&
    (branch === "main" || branch === "master") &&
    process.env.UPSTREAM_DIFF_ALLOW_APPLY !== "1"
  ) {
    fail("Refusing to apply on main. Checkout a branch first.");
  }

  const wrote = [];
  if (apply) {
    for (const item of cleanEntries) {
      const ours = blob("HEAD", item.entry.newPath);
      const theirs = item.entry.code === "D" ? null : blob(targetRev, item.entry.newPath);
      const unchanged =
        item.entry.code !== "D" && ours === theirs && item.entry.oldPath === item.entry.newPath;
      if (!unchanged) {
        writeResult(item.applied, targetRev);
        wrote.push(item.item.path);
      }
    }
  }

  const report = {
    applied: apply,
    clean,
    conflicts,
    counts: {
      clean: clean.length,
      conflict: conflicts.length,
      customised: customised.length,
      removed: removed.length,
      upstream: upstream.length,
    },
    customised,
    held,
    newer,
    notes: releaseNotes(pin.version, targetVersion),
    pinned: { commit: pinRev, version: pin.version },
    removed,
    target: { commit: targetRev, tag: targetTag, version: targetVersion },
    wrote,
  };

  if (json) process.stdout.write(`${JSON.stringify(report)}\n`);
  else process.stdout.write(`${summaryText(report)}\n`);
}

try {
  main();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
