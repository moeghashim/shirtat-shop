import type { AuthState } from "../../../lib/auth/types.ts";
import { adsFunnelAccessDecision, canViewAdsFunnel } from "./access.ts";
import assert from "node:assert/strict";
import test from "node:test";

const owner: AuthState = {
  mode: "auth",
  providers: { github: false, google: false },
  user: { email: "owner@example.com", id: "1", name: "Moe", role: "owner" },
};
const designer: AuthState = {
  mode: "auth",
  providers: { github: false, google: false },
  user: { email: "designer@example.com", id: "2", name: "Nora", role: "designer" },
};
const ownerEmail: AuthState = {
  mode: "auth",
  providers: { github: false, google: false },
  user: { email: "moe@10claws.com", id: "3", name: "Moe", role: "designer" },
};
const unsigned: AuthState = { mode: "auth", providers: { github: false, google: false }, user: null };
const demo: AuthState = { mode: "demo", providers: { github: false, google: false }, user: null };

test("only owners and demo can view the ads funnel", () => {
  assert.equal(canViewAdsFunnel(owner), true);
  assert.equal(canViewAdsFunnel(ownerEmail), true);
  assert.equal(canViewAdsFunnel(demo), true);
  assert.equal(canViewAdsFunnel(designer), false);
  assert.equal(canViewAdsFunnel(unsigned), false);
});

test("access decisions distinguish login from forbidden", () => {
  assert.equal(adsFunnelAccessDecision(owner), "allow");
  assert.equal(adsFunnelAccessDecision(demo), "allow");
  assert.equal(adsFunnelAccessDecision(unsigned), "unauthenticated");
  assert.equal(adsFunnelAccessDecision(designer), "forbidden");
});
