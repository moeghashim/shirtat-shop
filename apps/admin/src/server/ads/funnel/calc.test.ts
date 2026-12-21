import {
  aggregatePeriod,
  conversionRate,
  inPeriod,
  metaStages,
  mkStage,
  ordersInWindow,
  siteStages,
  worstOf,
} from "./calc.ts";
import { SAMPLE_FUNNEL_SNAPSHOT } from "./sample.ts";
import assert from "node:assert/strict";
import test from "node:test";

test("inPeriod keeps last 14 full days and the partial today", () => {
  assert.equal(inPeriod("2026-12-20", "2026-12-21", "14 days"), true);
  assert.equal(inPeriod("2026-12-21", "2026-12-21", "14 days"), false);
  assert.equal(inPeriod("2026-12-21", "2026-12-21", "Today"), true);
  assert.equal(inPeriod("2026-12-20", "2026-12-21", "Today"), false);
});

test("aggregatePeriod matches the canvas 14-day Meta totals", () => {
  const { M, S } = aggregatePeriod(SAMPLE_FUNNEL_SNAPSHOT, "14 days");
  assert.equal(M.imp, 6031);
  assert.equal(M.clicks, 133);
  assert.equal(M.visits, 116);
  assert.equal(M.pur, 2);
  assert.equal(M.reach, 4139);
  assert.equal(S.orders, 5);
  assert.ok(Math.abs(M.usd - 136.58) < 0.02);
});

test("worstOf ignores stages below the 30-enter sample and picks the lowest rate", () => {
  const stages = [
    mkStage("Click → visit", 133, 116),
    mkStage("Visit → cart", 116, 13),
    mkStage("Cart → checkout", 13, 5),
    mkStage("Checkout → purchase", 5, 2),
  ];
  const worst = worstOf(stages);
  assert.ok(worst);
  assert.equal(worst.label, "Visit → cart");
  assert.equal(stages.find((stage) => stage.label === "Cart → checkout")?.eligible, false);
});

test("meta and site stages use the canvas labels", () => {
  const agg = aggregatePeriod(SAMPLE_FUNNEL_SNAPSHOT, "14 days");
  assert.deepEqual(
    metaStages(agg).map((stage) => stage.label),
    ["Click → visit", "Visit → cart", "Cart → checkout", "Checkout → purchase"],
  );
  assert.deepEqual(
    siteStages(agg).map((stage) => stage.label),
    ["Page view → product view", "Product view → cart", "Cart → checkout", "Checkout → order"],
  );
  const siteWorst = worstOf(siteStages(agg));
  assert.equal(siteWorst?.label, "Product view → cart");
});

test("conversionRate and order window helpers", () => {
  assert.equal(conversionRate(2, 116).toFixed(2), "1.72");
  assert.equal(conversionRate(1, 0), 0);
  const orders = ordersInWindow(SAMPLE_FUNNEL_SNAPSHOT, "14 days");
  assert.equal(orders.length, 5);
  assert.equal(ordersInWindow(SAMPLE_FUNNEL_SNAPSHOT, "Today").length, 0);
});
