import { applySampleRating, sampleChatDetail } from "./chat-fixture.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("a sample rating cannot add an arbitrary turn id", () => {
  const form = new FormData();
  form.set("rating", "down");
  form.set("turnId", "not-a-sample-turn");
  form.set("note", "ignore this");
  const result = applySampleRating(form);
  assert.equal(result.ok, false);
  assert.equal(result.code, "invalid");
  const detail = sampleChatDetail();
  assert.equal(
    detail.turns.some((turn) => turn.turn.turnId === "not-a-sample-turn"),
    false,
  );
});

test("a known sample reply can be rated", () => {
  const form = new FormData();
  form.set("rating", "down");
  form.set("turnId", "turn_ar");
  form.set("note", "The size was wrong.");
  const result = applySampleRating(form);
  assert.equal(result.ok, true);
  const turn = sampleChatDetail().turns.find((item) => item.turn.turnId === "turn_ar");
  assert.equal(turn?.feedback?.verdict, "fail");
  assert.equal(turn?.feedback?.note, "The size was wrong.");
});
