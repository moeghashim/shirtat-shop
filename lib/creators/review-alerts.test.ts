import assert from "node:assert/strict";
import test from "node:test";

import {
  type DesignAlertNote,
  REVIEW_ALERT_WINDOW_MS,
  dueAlertBatches,
  reviewAlertMessage,
} from "./review-alerts";

const start = Date.parse("2026-11-30T09:00:00.000Z");

function note(
  partial: Partial<DesignAlertNote> & Pick<DesignAlertNote, "designId">,
): DesignAlertNote {
  return {
    createdAt: new Date(start).toISOString(),
    creatorId: "creator-fadi",
    designerName: "Fadi",
    ...partial,
  };
}

test("the review window is between 15 and 30 minutes", () => {
  assert.ok(REVIEW_ALERT_WINDOW_MS >= 15 * 60 * 1000);
  assert.ok(REVIEW_ALERT_WINDOW_MS <= 30 * 60 * 1000);
});

test("35 designs uploaded inside 15 minutes stay one email until the window elapses", () => {
  const notes = Array.from({ length: 35 }, (_, index) =>
    note({
      createdAt: new Date(start + index * 20_000).toISOString(),
      designId: `design-${String(index).padStart(2, "0")}`,
    }),
  );
  const early = dueAlertBatches(notes, start + 15 * 60 * 1000);
  assert.equal(early.due.length, 0);
  assert.equal(early.pending.length, 35);

  const due = dueAlertBatches(notes, start + REVIEW_ALERT_WINDOW_MS);
  assert.equal(due.due.length, 1);
  assert.equal(due.due[0]?.creatorId, "creator-fadi");
  assert.equal(due.due[0]?.designerName, "Fadi");
  assert.equal(due.due[0]?.designIds.length, 35);
  assert.equal(due.pending.length, 0);
  assert.deepEqual(due.due[0]?.designIds.slice(0, 2), ["design-00", "design-01"]);
});

test("a later upload opens the next window, and designers do not share an email", () => {
  const notes = [
    note({ createdAt: new Date(start).toISOString(), designId: "first" }),
    note({ createdAt: new Date(start + 25 * 60 * 1000).toISOString(), designId: "second" }),
    note({
      createdAt: new Date(start + 60_000).toISOString(),
      creatorId: "creator-nora",
      designId: "nora-1",
      designerName: "Nora",
    }),
    note({ createdAt: new Date(start).toISOString(), designId: "first" }),
  ];
  const atTwenty = dueAlertBatches(notes, start + REVIEW_ALERT_WINDOW_MS);
  assert.deepEqual(
    atTwenty.due.map((batch) => [batch.creatorId, batch.designIds]),
    [["creator-fadi", ["first"]]],
  );
  assert.deepEqual(
    atTwenty.pending.map((item) => item.designId),
    ["second", "nora-1"],
  );

  const later = dueAlertBatches(notes, start + 25 * 60 * 1000 + REVIEW_ALERT_WINDOW_MS);
  assert.deepEqual(
    later.due.map((batch) => batch.designIds),
    [["first"], ["nora-1"], ["second"]],
  );
  assert.equal(later.pending.length, 0);
});

test("a note with no timestamp does not block the next window", () => {
  const notes = [
    note({ createdAt: "not-a-date", designId: "bad" }),
    note({ createdAt: new Date(start).toISOString(), designId: "good" }),
  ];
  const due = dueAlertBatches(notes, start + REVIEW_ALERT_WINDOW_MS);
  assert.deepEqual(due.due[0]?.designIds, ["good"]);
  assert.deepEqual(
    due.pending.map((item) => item.designId),
    ["bad"],
  );
});

test("the owner email names the designer, the count, and the inbox", () => {
  const message = reviewAlertMessage({
    count: 35,
    designerName: "Fadi <script>",
    inboxUrl: "https://admin.shirtat.co/dashboard/designers#waiting-for-review",
  });
  assert.match(message.subject, /Fadi <script> submitted 35 designs/);
  assert.match(message.subject, /بانتظار المراجعة/);
  assert.match(message.text, /Fadi <script> submitted 35 designs/);
  assert.match(
    message.text,
    /https:\/\/admin\.shirtat\.co\/dashboard\/designers#waiting-for-review/,
  );
  assert.match(message.html, /Fadi &lt;script&gt;/);
  assert.doesNotMatch(message.html, /<script>/);
  assert.match(message.html, /Open the review inbox/);
  assert.match(message.html, /افتح صندوق المراجعة/);
  assert.match(
    message.html,
    /href="https:\/\/admin\.shirtat\.co\/dashboard\/designers#waiting-for-review"/,
  );

  const one = reviewAlertMessage({
    count: 1,
    designerName: "Nora",
    inboxUrl: "https://admin.shirtat.co/dashboard/designers#waiting-for-review",
  });
  assert.match(one.subject, /1 design/);
  assert.match(one.text, /تصميم واحد/);
});
