import { suggestionsForApprovalView } from "../../../../../lib/design-suggestions/index.ts";
import {
  applySampleSuggestionAction,
  resetSampleDesignSuggestions,
  sampleDesignSuggestionsView,
} from "./design-suggestions-fixture.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("the default sample queue hides declined suggestions and keeps pending counts", () => {
  resetSampleDesignSuggestions();
  const before = sampleDesignSuggestionsView();
  assert.equal(
    before.items.every((item) => item.approvalStatus !== "declined"),
    true,
  );
  assert.ok(before.items.length > 12);
  const target = before.items.find((item) => item.approvalStatus === "pending");
  if (!target) throw new Error("expected a pending sample suggestion");

  const form = new FormData();
  form.set("id", target.id);
  form.set("approvalStatus", "declined");
  const result = applySampleSuggestionAction("status", form);
  assert.equal(result.ok, true);

  const after = sampleDesignSuggestionsView();
  assert.equal(
    after.items.some((item) => item.id === target.id),
    false,
  );
  assert.equal(after.counts.pending, before.counts.pending - 1);
  assert.equal(after.counts.declined, before.counts.declined + 1);
  assert.equal(after.counts.total, before.counts.total);

  const declined = sampleDesignSuggestionsView({ approvalStatus: "declined" });
  assert.equal(
    declined.items.some((item) => item.id === target.id),
    true,
  );
  assert.equal(
    declined.items.every((item) => item.approvalStatus === "declined"),
    true,
  );
});

test("an explicit declined filter still lists declined suggestions", () => {
  resetSampleDesignSuggestions();
  const pending = sampleDesignSuggestionsView({ approvalStatus: "pending" }).items[0];
  if (!pending) throw new Error("expected a pending sample suggestion");
  const form = new FormData();
  form.set("id", pending.id);
  form.set("approvalStatus", "declined");
  applySampleSuggestionAction("status", form);

  const declined = sampleDesignSuggestionsView({ status: "declined" });
  assert.equal(declined.items.length, 1);
  assert.equal(declined.items[0]?.id, pending.id);
});

test("suggestionsForApprovalView keeps declined rows only when that status is requested", () => {
  const rows = [
    { approvalStatus: "pending" as const, id: "a" },
    { approvalStatus: "approved" as const, id: "b" },
    { approvalStatus: "declined" as const, id: "c" },
  ];
  assert.deepEqual(
    suggestionsForApprovalView(rows).map((row) => row.id),
    ["a", "b"],
  );
  assert.deepEqual(
    suggestionsForApprovalView(rows, "declined").map((row) => row.id),
    ["c"],
  );
});
