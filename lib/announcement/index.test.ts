import assert from "node:assert/strict";
import test from "node:test";

import { translate } from "../i18n";
import {
  SALE_ANNOUNCEMENT_END,
  SALE_ANNOUNCEMENT_END_MS,
  SALE_ANNOUNCEMENT_HREF,
  SALE_ANNOUNCEMENT_LABEL,
  SALE_ANNOUNCEMENT_START_MS,
  isSaleAnnouncementVisible,
  saleAnnouncementBootScript,
} from "./index";

const END = SALE_ANNOUNCEMENT_END_MS;
const START = SALE_ANNOUNCEMENT_START_MS;

test("the sale bar is visible from the start until just before the end", () => {
  assert.equal(isSaleAnnouncementVisible(START), true);
  assert.equal(isSaleAnnouncementVisible(Date.parse("2027-02-08T14:00:00Z")), true);
  assert.equal(isSaleAnnouncementVisible(END - 1), true);
});

test("the sale bar is hidden before the start and once the clock reaches the end", () => {
  assert.equal(SALE_ANNOUNCEMENT_END, "2027-03-15T07:00:00Z");
  assert.equal(isSaleAnnouncementVisible(START - 1), false);
  assert.equal(isSaleAnnouncementVisible(END), false);
  assert.equal(isSaleAnnouncementVisible(Date.parse("2027-03-15T08:00:00Z")), false);
});

test("Arabic shoppers get the Ramadan announcement in Arabic", () => {
  assert.equal(
    translate("ar", SALE_ANNOUNCEMENT_LABEL),
    "هدايا رمضان والعيد 2027 بخط عربي. تصفّح دليل الهدايا.",
  );
  assert.equal(translate("en", SALE_ANNOUNCEMENT_LABEL), SALE_ANNOUNCEMENT_LABEL);
});

test("the announcement links to the Ramadan and Eid gift guide", () => {
  assert.equal(SALE_ANNOUNCEMENT_HREF, "/ramadan-eid-gifts");
});

test("the boot script hides the bar when the clock is past the end", () => {
  const attributes = new Map<string, string>();
  const document = {
    documentElement: {
      setAttribute(name: string, value: string) {
        attributes.set(name, value);
      },
    },
  };
  const run = new Function("document", "Date", "setTimeout", saleAnnouncementBootScript());

  run(document, { now: () => END + 1_000 }, () => {
    throw new Error("no timer after the end");
  });
  assert.equal(attributes.get("data-sale-announcement"), "off");

  attributes.clear();
  let delay = 0;
  run(document, { now: () => END - 1_000 }, (_sync: () => void, ms: number) => {
    delay = ms;
  });
  assert.equal(attributes.has("data-sale-announcement"), false);
  assert.equal(delay, 1_000);
});
