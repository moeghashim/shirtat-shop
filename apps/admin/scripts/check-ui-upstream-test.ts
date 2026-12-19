import { checkUiUpstream, OVERLAY_GUIDANCE, sha256, type UiSdkLock } from "./check-ui-upstream.ts";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

async function createFixture() {
  const rootDir = await mkdtemp(path.join(tmpdir(), "tenboards-ui-upstream-test-"));
  const uiDir = path.join(rootDir, "src/components/ui");
  await mkdir(uiDir, { recursive: true });

  const buttonSource = 'export function Button() { return <button data-slot="button" /> }\n';
  const inputSource = 'export function Input() { return <input data-slot="input" /> }\n';

  await writeFile(path.join(uiDir, "button.tsx"), buttonSource);
  await writeFile(path.join(uiDir, "input.tsx"), inputSource);

  await writeFile(path.join(rootDir, "components.json"), `${JSON.stringify({ style: "ui-sdk-nova" }, null, 2)}\n`);
  await writeFile(
    path.join(rootDir, "package.json"),
    `${JSON.stringify({ dependencies: { "@ui-sdk/react": "0.1.0-beta.25", "@ui-sdk/core": "0.1.0-beta.25" } }, null, 2)}\n`,
  );

  const lock: UiSdkLock = {
    shadcnVersion: "4.24.1",
    style: "ui-sdk-nova",
    packages: {
      "@ui-sdk/core": "0.1.0-beta.25",
      "@ui-sdk/react": "0.1.0-beta.25",
    },
    components: ["button", "input"],
    files: {
      "button.tsx": sha256(buttonSource),
      "input.tsx": sha256(inputSource),
    },
  };
  await writeFile(path.join(rootDir, "ui-sdk.lock.json"), `${JSON.stringify(lock, null, 2)}\n`);

  return { rootDir, uiDir };
}

test("passes when ui/ files and pinned packages match lock", async () => {
  const { rootDir } = await createFixture();
  try {
    const result = await checkUiUpstream({ rootDir });
    assert.equal(result.ok, true);
    assert.deepEqual(result.errors, []);
    assert.equal(result.checkedFiles, 2);
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("fails on a tampered ui/ file", async () => {
  const { rootDir, uiDir } = await createFixture();
  try {
    await writeFile(path.join(uiDir, "button.tsx"), "// hand edit\n");
    const result = await checkUiUpstream({ rootDir });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((error) => error.includes("Modified generated file src/components/ui/button.tsx")));
    assert.ok(OVERLAY_GUIDANCE.includes("src/styles/ui-overrides.css"));
    assert.ok(OVERLAY_GUIDANCE.includes("src/components/ui-ext/"));
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("fails on an extra untracked file in ui/", async () => {
  const { rootDir, uiDir } = await createFixture();
  try {
    await writeFile(path.join(uiDir, "custom.tsx"), "export const Custom = () => null;\n");
    const result = await checkUiUpstream({ rootDir });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((error) => error.includes("Untracked file in src/components/ui/: custom.tsx")));
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("fails on a missing locked file in ui/", async () => {
  const { rootDir, uiDir } = await createFixture();
  try {
    await rm(path.join(uiDir, "input.tsx"));
    const result = await checkUiUpstream({ rootDir });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((error) => error.includes("Missing locked file in src/components/ui/: input.tsx")));
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});

test("fails when a locked package uses a caret range instead of an exact pin", async () => {
  const { rootDir } = await createFixture();
  try {
    await writeFile(
      path.join(rootDir, "package.json"),
      `${JSON.stringify({ dependencies: { "@ui-sdk/react": "^0.1.0-beta.25", "@ui-sdk/core": "0.1.0-beta.25" } }, null, 2)}\n`,
    );
    const result = await checkUiUpstream({ rootDir });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((error) => error.includes('expected exact pin "0.1.0-beta.25"')));
  } finally {
    await rm(rootDir, { recursive: true, force: true });
  }
});
