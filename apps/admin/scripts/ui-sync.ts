import { sha256, type UiSdkLock } from "./check-ui-upstream.ts";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    version: { type: "string" },
    shadcn: { type: "string" },
    all: { type: "boolean", default: false },
  },
});

const rootDir = process.cwd();
const uiDir = path.join(rootDir, "src/components/ui");
const lockPath = path.join(rootDir, "ui-sdk.lock.json");
const packageJsonPath = path.join(rootDir, "package.json");
const componentsJsonPath = path.join(rootDir, "components.json");

function runCommand(command: string, args: string[], cwd: string): string {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, CI: "1", npm_config_yes: "true" },
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed:\n${result.stderr || result.stdout}`);
  }
  return result.stdout.trim();
}

function npmLatestVersion(pkg: string): string {
  return runCommand("npm", ["view", pkg, "version"], rootDir);
}

function primitivePackagesForStyle(style: string, existingLock?: UiSdkLock): string[] {
  if (style.startsWith("ui-sdk")) return ["@ui-sdk/core", "@ui-sdk/react"];
  if (existingLock && Object.keys(existingLock.packages).length > 0) {
    return Object.keys(existingLock.packages).sort();
  }
  throw new Error(`Unsupported style "${style}": cannot infer primitive packages.`);
}

function releasesUrlForStyle(style: string): string {
  if (style.startsWith("ui-sdk")) return "https://github.com/vercel-labs/ui/releases";
  return "https://github.com/shadcn-ui/ui/releases";
}

const componentsJson = JSON.parse(await readFile(componentsJsonPath, "utf8")) as {
  style: string;
  tailwind?: { css?: string };
};
const style = componentsJson.style;

let existingLock: UiSdkLock | undefined;
try {
  existingLock = JSON.parse(await readFile(lockPath, "utf8")) as UiSdkLock;
} catch {
  existingLock = undefined;
}

const primitivePackages = primitivePackagesForStyle(style, existingLock);
const targetShadcnVersion = values.shadcn ?? npmLatestVersion("shadcn");
const targetPackageVersions: Record<string, string> = {};
for (const pkg of primitivePackages) {
  targetPackageVersions[pkg] = values.version ?? npmLatestVersion(pkg);
}

const tempDir = await mkdtemp(path.join(tmpdir(), "tenboards-ui-sync-"));
try {
  const cssRelPath = componentsJson.tailwind?.css ?? "src/styles/styles.css";
  await mkdir(path.join(tempDir, path.dirname(cssRelPath)), { recursive: true });
  await writeFile(path.join(tempDir, cssRelPath), '@import "tailwindcss";\n');
  await copyFile(componentsJsonPath, path.join(tempDir, "components.json"));
  await writeFile(
    path.join(tempDir, "tsconfig.json"),
    `${JSON.stringify(
      {
        compilerOptions: {
          baseUrl: ".",
          paths: { "@/*": ["./src/*"] },
        },
      },
      null,
      2,
    )}\n`,
  );
  await writeFile(
    path.join(tempDir, "package.json"),
    `${JSON.stringify({ name: "tenboards-ui-sync-tmp", private: true, type: "module", dependencies: {} }, null, 2)}\n`,
  );

  const existingComponentNames = (await readdir(uiDir).catch(() => []))
    .filter((name) => name.endsWith(".tsx") || name.endsWith(".ts"))
    .map((name) => name.replace(/\.tsx?$/, ""))
    .sort();

  let componentList: string[] | null = null;
  if (!values.all) {
    if (existingLock?.components?.length) {
      componentList = existingLock.components;
    } else if (existingComponentNames.length) {
      componentList = existingComponentNames;
    }
  }

  const shadcnArgs = componentList
    ? ["--yes", `shadcn@${targetShadcnVersion}`, "add", ...componentList, "-y", "-o", "--silent"]
    : ["--yes", `shadcn@${targetShadcnVersion}`, "add", "-a", "-y", "-o", "--silent"];

  console.log(
    `Generating ${componentList ? `${componentList.length} locked components` : "all components"} with shadcn@${targetShadcnVersion} (${style})...`,
  );
  runCommand("npx", shadcnArgs, tempDir);

  const generatedUiDir = path.join(tempDir, "src/components/ui");
  const generatedEntries = (await readdir(generatedUiDir))
    .filter((name) => name.endsWith(".tsx") || name.endsWith(".ts"))
    .sort();

  const existingEntries = (await readdir(uiDir).catch(() => []))
    .filter((name) => name.endsWith(".tsx") || name.endsWith(".ts"))
    .sort();

  const existingHashes = new Map<string, string>();
  for (const name of existingEntries) {
    existingHashes.set(name, sha256(await readFile(path.join(uiDir, name))));
  }

  await mkdir(uiDir, { recursive: true });

  const addedFiles: string[] = [];
  const modifiedFiles: string[] = [];
  const removedFiles: string[] = [];
  const newFileHashes: Record<string, string> = {};
  const generatedSet = new Set(generatedEntries);

  for (const name of existingEntries) {
    if (!generatedSet.has(name)) {
      await rm(path.join(uiDir, name));
      removedFiles.push(name);
    }
  }

  for (const name of generatedEntries) {
    const content = await readFile(path.join(generatedUiDir, name));
    const hash = sha256(content);
    newFileHashes[name] = hash;
    const prevHash = existingHashes.get(name);
    if (!prevHash) {
      addedFiles.push(name);
      await writeFile(path.join(uiDir, name), content);
    } else if (prevHash !== hash) {
      modifiedFiles.push(name);
      await writeFile(path.join(uiDir, name), content);
    }
  }

  // Inspect dependencies added by shadcn in the temp project
  const tempPkg = JSON.parse(await readFile(path.join(tempDir, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
  };
  const tempDeps = tempPkg.dependencies ?? {};

  const repoPkgText = await readFile(packageJsonPath, "utf8");
  const repoPkg = JSON.parse(repoPkgText) as {
    dependencies: Record<string, string>;
    [key: string]: unknown;
  };
  const prevDeps = { ...repoPkg.dependencies };

  const addedDeps: string[] = [];
  const updatedDeps: string[] = [];

  // Ensure primitive packages are pinned exactly
  for (const [pkg, ver] of Object.entries(targetPackageVersions)) {
    if (!repoPkg.dependencies[pkg]) {
      addedDeps.push(`${pkg}@${ver}`);
    } else if (repoPkg.dependencies[pkg] !== ver) {
      updatedDeps.push(`${pkg}: ${repoPkg.dependencies[pkg]} -> ${ver}`);
    }
    repoPkg.dependencies[pkg] = ver;
  }

  // Add any newly required runtime dependencies discovered by shadcn (excluding primitives already pinned)
  for (const [pkg, ver] of Object.entries(tempDeps)) {
    if (pkg in targetPackageVersions) continue;
    if (!repoPkg.dependencies[pkg]) {
      repoPkg.dependencies[pkg] = ver;
      addedDeps.push(`${pkg}@${ver}`);
    }
  }

  // Sort dependencies alphabetically to keep diffs clean
  repoPkg.dependencies = Object.fromEntries(
    Object.entries(repoPkg.dependencies).sort(([a], [b]) => a.localeCompare(b)),
  );

  const pkgChanged = JSON.stringify(prevDeps) !== JSON.stringify(repoPkg.dependencies);
  if (pkgChanged) {
    await writeFile(packageJsonPath, `${JSON.stringify(repoPkg, null, 2)}\n`);
    runCommand("npx", ["biome", "format", "--write", "package.json"], rootDir);
    console.log("Installing updated dependencies...");
    runCommand("npm", ["install"], rootDir);
  }

  const newLock: UiSdkLock = {
    shadcnVersion: targetShadcnVersion,
    style,
    packages: Object.fromEntries(Object.entries(targetPackageVersions).sort(([a], [b]) => a.localeCompare(b))),
    components: generatedEntries.map((name) => name.replace(/\.tsx?$/, "")).sort(),
    files: newFileHashes,
  };
  const newLockText = `${JSON.stringify(newLock, null, 2)}\n`;
  const prevLockText = await readFile(lockPath, "utf8").catch(() => "");
  if (newLockText !== prevLockText) {
    await writeFile(lockPath, newLockText);
    runCommand("npx", ["biome", "format", "--write", "ui-sdk.lock.json"], rootDir);
  }

  console.log("\n=== ui:sync summary ===");
  console.log(`Style: ${style} (shadcn@${targetShadcnVersion})`);
  for (const [pkg, ver] of Object.entries(newLock.packages)) {
    const oldVer = existingLock?.packages[pkg] ?? "(none)";
    console.log(`  ${pkg}: ${oldVer} -> ${ver}`);
  }
  console.log(
    `Files: ${generatedEntries.length} total, ${addedFiles.length} added, ${modifiedFiles.length} modified, ${removedFiles.length} removed`,
  );
  if (addedFiles.length) console.log(`  Added: ${addedFiles.join(", ")}`);
  if (modifiedFiles.length) console.log(`  Modified: ${modifiedFiles.join(", ")}`);
  if (removedFiles.length) console.log(`  Removed: ${removedFiles.join(", ")}`);
  if (addedDeps.length) console.log(`Dependencies added: ${addedDeps.join(", ")}`);
  if (updatedDeps.length) console.log(`Dependencies updated: ${updatedDeps.join(", ")}`);
  console.log(`Upstream releases: ${releasesUrlForStyle(style)}`);
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
