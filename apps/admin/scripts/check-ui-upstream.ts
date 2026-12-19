import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export interface UiSdkLock {
  shadcnVersion: string;
  style: string;
  packages: Record<string, string>;
  components: string[];
  files: Record<string, string>;
}

export const OVERLAY_GUIDANCE =
  "src/components/ui/ is generated output and must never be hand-edited. " +
  "Put styling customisations in src/styles/ui-overrides.css and markup or behaviour wrappers in src/components/ui-ext/. " +
  "To update primitives from upstream, run `npm run ui:sync`.";

export function sha256(content: Buffer | string): string {
  return createHash("sha256").update(content).digest("hex");
}

function isExactVersion(version: string): boolean {
  return /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(version);
}

export interface CheckUiUpstreamOptions {
  rootDir?: string;
  uiDir?: string;
  lockPath?: string;
  packageJsonPath?: string;
  componentsJsonPath?: string;
}

export interface CheckUiUpstreamResult {
  ok: boolean;
  errors: string[];
  checkedFiles: number;
  style: string;
}

export async function checkUiUpstream(options: CheckUiUpstreamOptions = {}): Promise<CheckUiUpstreamResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const uiDir = options.uiDir ?? path.join(rootDir, "src/components/ui");
  const lockPath = options.lockPath ?? path.join(rootDir, "ui-sdk.lock.json");
  const packageJsonPath = options.packageJsonPath ?? path.join(rootDir, "package.json");
  const componentsJsonPath = options.componentsJsonPath ?? path.join(rootDir, "components.json");

  const errors: string[] = [];

  let lock: UiSdkLock;
  try {
    lock = JSON.parse(await readFile(lockPath, "utf8")) as UiSdkLock;
  } catch (error) {
    return {
      ok: false,
      errors: [
        `Cannot read ${path.relative(rootDir, lockPath)}: ${error instanceof Error ? error.message : String(error)}`,
      ],
      checkedFiles: 0,
      style: "",
    };
  }

  if (
    typeof lock.shadcnVersion !== "string" ||
    typeof lock.style !== "string" ||
    !lock.packages ||
    typeof lock.packages !== "object" ||
    !Array.isArray(lock.components) ||
    !lock.files ||
    typeof lock.files !== "object"
  ) {
    return {
      ok: false,
      errors: ["ui-sdk.lock.json is malformed: expected shadcnVersion, style, packages, components and files."],
      checkedFiles: 0,
      style: "",
    };
  }

  try {
    const componentsJson = JSON.parse(await readFile(componentsJsonPath, "utf8")) as { style?: string };
    if (componentsJson.style !== lock.style) {
      errors.push(
        `components.json style (${componentsJson.style}) does not match ui-sdk.lock.json style (${lock.style}).`,
      );
    }
  } catch (error) {
    errors.push(`Cannot read components.json: ${error instanceof Error ? error.message : String(error)}`);
  }

  try {
    const pkg = JSON.parse(await readFile(packageJsonPath, "utf8")) as { dependencies?: Record<string, string> };
    const deps = pkg.dependencies ?? {};
    for (const [name, lockedVersion] of Object.entries(lock.packages)) {
      if (!isExactVersion(lockedVersion)) {
        errors.push(`Locked package ${name} version "${lockedVersion}" must be an exact version (no range prefix).`);
      }
      const actual = deps[name];
      if (!actual) {
        errors.push(`Locked package ${name}@${lockedVersion} is missing from package.json dependencies.`);
      } else if (actual !== lockedVersion) {
        errors.push(
          `package.json has ${name}="${actual}", expected exact pin "${lockedVersion}" from ui-sdk.lock.json.`,
        );
      }
    }
  } catch (error) {
    errors.push(`Cannot read package.json: ${error instanceof Error ? error.message : String(error)}`);
  }

  const actualEntries: string[] = [];
  try {
    const dirents = await readdir(uiDir, { withFileTypes: true });
    for (const dirent of dirents) {
      if (dirent.isDirectory()) {
        errors.push(`Unexpected directory in src/components/ui/: ${dirent.name}`);
      } else {
        actualEntries.push(dirent.name);
      }
    }
    actualEntries.sort();
  } catch (error) {
    errors.push(`Cannot read src/components/ui/: ${error instanceof Error ? error.message : String(error)}`);
  }

  const lockedNames = Object.keys(lock.files).sort();
  const lockedSet = new Set(lockedNames);
  const actualSet = new Set(actualEntries);

  for (const name of actualEntries) {
    if (!lockedSet.has(name)) {
      errors.push(`Untracked file in src/components/ui/: ${name} (not listed in ui-sdk.lock.json).`);
    }
  }

  for (const name of lockedNames) {
    if (!actualSet.has(name)) {
      errors.push(`Missing locked file in src/components/ui/: ${name}.`);
      continue;
    }
    const content = await readFile(path.join(uiDir, name));
    const actualHash = sha256(content);
    if (actualHash !== lock.files[name]) {
      errors.push(
        `Modified generated file src/components/ui/${name} (hash ${actualHash.slice(0, 12)} !== locked ${lock.files[name].slice(0, 12)}).`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    checkedFiles: lockedNames.length,
    style: lock.style,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await checkUiUpstream();
  if (!result.ok) {
    for (const error of result.errors) {
      console.error(`FAIL ui-upstream: ${error}`);
    }
    console.error(`\n${OVERLAY_GUIDANCE}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS ui-upstream: ${result.checkedFiles} generated files match ui-sdk.lock.json (${result.style}).`);
  }
}
