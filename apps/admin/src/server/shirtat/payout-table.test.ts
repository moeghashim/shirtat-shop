import { isMissingPayoutTable } from "./payout-table.ts";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("a missing creator_payout table is recognized without treating other errors as missing", () => {
  assert.equal(isMissingPayoutTable({ code: "42P01" }), true);
  assert.equal(isMissingPayoutTable({ message: 'relation "creator_payout" does not exist' }), true);
  assert.equal(isMissingPayoutTable({ code: "23505", message: "duplicate key" }), false);
  assert.equal(isMissingPayoutTable({ cause: { code: "42P01" } }), true);
});

test("migration 0018 only adds creator_payout", async () => {
  const sql = await readFile(new URL("../db/migrations/0018_creator_payout.sql", import.meta.url), "utf8");
  assert.match(sql, /CREATE TABLE "creator_payout"/);
  assert.doesNotMatch(sql, /\b(DROP|DELETE|TRUNCATE|UPDATE|ALTER TABLE)\b/i);
});
