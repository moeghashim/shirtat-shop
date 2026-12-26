import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("storefront directory cache is time-based remote cache without tag expiry", async () => {
  const source = await readFile(new URL("./server.ts", import.meta.url), "utf8");
  assert.match(source, /"use cache: remote"/);
  assert.match(source, /cacheLife\("hours"\)/);
  assert.match(source, /listCreatorRecords\(\)/);
  assert.doesNotMatch(source, /cacheTag\(/);
  assert.doesNotMatch(source, /revalidateTag\(/);
  assert.doesNotMatch(source, /expire:\s*0/);
});

test("product-page designer credits read the cached directory", async () => {
  const source = await readFile(new URL("../designers/server.ts", import.meta.url), "utf8");
  assert.match(source, /getCreatorDirectory\(\)/);
  assert.doesNotMatch(source, /listCreators\(/);
});

test("admin designer views keep the live creator list", async () => {
  const source = await readFile(new URL("../admin-api/designers.ts", import.meta.url), "utf8");
  assert.match(source, /listCreators\(/);
  assert.doesNotMatch(source, /getCreatorDirectory\(/);
});
