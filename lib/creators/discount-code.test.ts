import assert from "node:assert/strict";
import test from "node:test";

import { translate } from "@/lib/i18n";

import {
  attachDesignerDiscount,
  codeCandidates,
  codesWithDesignerShipping,
  designerDiscountInput,
  type DesignerDiscount,
  type DiscountClient,
  DiscountCodeTakenError,
  discountAdminUrl,
  ensureCreatorDiscount,
  isDesignerDiscount,
  mightBeDesignerCode,
  needsDesignerDiscount,
  referralFromLines,
} from "./discount-code";
import type { CreatorRecord, CreatorStatus } from "./types";

function creator(partial: Partial<CreatorRecord> = {}): CreatorRecord {
  return {
    agreedToTermsAt: "2026-01-01T00:00:00.000Z",
    bio: "",
    country: "LB",
    createdAt: "2026-01-01T00:00:00.000Z",
    email: "fadi@example.com",
    handle: "fadi",
    id: "c1",
    locale: "en",
    name: "Fadi",
    payoutMethod: "paypal",
    portfolioLinks: [],
    reviewedAt: "2026-01-02T00:00:00.000Z",
    status: "approved",
    submissions: [],
    tierOverride: "auto",
    updatedAt: "2026-01-02T00:00:00.000Z",
    ...partial,
  };
}

function node(partial: Partial<DesignerDiscount> = {}): DesignerDiscount {
  return {
    allItems: true,
    basic: true,
    code: "FADI15",
    id: "gid://shopify/DiscountCodeNode/1",
    percentage: 0.15,
    redeemCodeId: "gid://shopify/DiscountRedeemCode/1",
    shippingDiscounts: true,
    usageCount: 0,
    ...partial,
  };
}

function client(seed: Record<string, DesignerDiscount | "other"> = {}): DiscountClient & {
  created: string[];
  renamed: string[];
} {
  const discounts = new Map<string, DesignerDiscount>();
  for (const [code, value] of Object.entries(seed)) {
    discounts.set(
      code,
      value === "other"
        ? node({
            allItems: false,
            code,
            id: `gid://shopify/DiscountCodeNode/${code}`,
            percentage: 0.1,
          })
        : value,
    );
  }
  const created: string[] = [];
  const renamed: string[] = [];
  return {
    created,
    async create(code, handle) {
      if (discounts.has(code)) throw new DiscountCodeTakenError(`${code} taken`);
      const made = node({
        code,
        id: `gid://shopify/DiscountCodeNode/${code}`,
        redeemCodeId: `gid://shopify/DiscountRedeemCode/${code}`,
      });
      discounts.set(code, made);
      created.push(`${handle}:${code}`);
      return made;
    },
    async get(id) {
      return [...discounts.values()].find((discount) => discount.id === id) ?? null;
    },
    async lookup(code) {
      return discounts.get(code.toUpperCase()) ?? discounts.get(code) ?? null;
    },
    async rename(id, code) {
      const current = [...discounts.values()].find((discount) => discount.id === id);
      if (!current) throw new Error("missing");
      if (
        [...discounts.keys()].some(
          (key) => key.toUpperCase() === code.toUpperCase() && key !== current.code,
        )
      ) {
        throw new DiscountCodeTakenError(`${code} taken`);
      }
      discounts.delete(current.code);
      const next = { ...current, code: code.toUpperCase() };
      discounts.set(next.code, next);
      renamed.push(`${id}:${code}`);
      return next;
    },
    renamed,
  };
}

test("code candidates are the handle plus 15, then two collision suffixes", () => {
  assert.deepEqual(codeCandidates("fadi"), ["FADI15", "FADI15A", "FADI152"]);
  assert.deepEqual(codeCandidates("Al-Ali"), ["AL-ALI15", "AL-ALI15A", "AL-ALI152"]);
  assert.deepEqual(codeCandidates("a"), []);
});

test("designer-shaped codes are the ones that also get free shipping", () => {
  for (const code of ["FADI15", "nihad15", "MOES15", "AL-ALI15A", "FADI152"]) {
    assert.equal(mightBeDesignerCode(code), true, code);
  }
  for (const code of ["FREESHIP", "tenten", "SHIRTAT-AI", "MASAFREESHIP", "15", "A15"]) {
    assert.equal(mightBeDesignerCode(code), false, code);
  }
  assert.deepEqual(
    codesWithDesignerShipping([
      { applicable: true, code: "fadi15" },
      { applicable: true, code: "TENTEN" },
    ]),
    ["fadi15", "TENTEN", "FREESHIP"],
  );
  assert.deepEqual(codesWithDesignerShipping([{ applicable: false, code: "FADI15" }]), ["FADI15"]);
  assert.deepEqual(
    codesWithDesignerShipping([
      { applicable: true, code: "FADI15" },
      { applicable: false, code: "freeship" },
    ]),
    ["FADI15", "freeship"],
  );
  assert.deepEqual(codesWithDesignerShipping([{ applicable: true, code: "TENTEN" }]), ["TENTEN"]);
  assert.deepEqual(codesWithDesignerShipping([]), []);
});

test("the Shopify discount matches the codes created by hand", () => {
  assert.deepEqual(designerDiscountInput("FADI15", "fadi", "2026-11-29T00:00:00.000Z"), {
    appliesOncePerCustomer: false,
    code: "FADI15",
    combinesWith: {
      orderDiscounts: false,
      productDiscounts: false,
      shippingDiscounts: true,
    },
    customerGets: {
      items: { all: true },
      value: { percentage: 0.15 },
    },
    customerSelection: { all: true },
    endsAt: null,
    startsAt: "2026-11-29T00:00:00.000Z",
    title: "Designer fadi 15%",
    usageLimit: null,
  });
  assert.equal(isDesignerDiscount(node()), true);
  assert.equal(isDesignerDiscount(node({ percentage: 15 })), true);
  assert.equal(isDesignerDiscount(node({ percentage: 0.1 })), false);
  assert.equal(isDesignerDiscount(node({ allItems: false })), true);
  assert.equal(isDesignerDiscount(node({ basic: false })), false);
  assert.equal(
    discountAdminUrl("gid://shopify/DiscountCodeNode/1729027834078", "shirtatco"),
    "https://admin.shopify.com/store/shirtatco/discounts/1729027834078",
  );
});

test("a stored code is left alone", async () => {
  const calls = client();
  const record = creator({
    discountCode: "FADI15",
    discountId: "gid://shopify/DiscountCodeNode/1",
    discountRedeemCodeId: "gid://shopify/DiscountRedeemCode/1",
  });
  await ensureCreatorDiscount(record, calls);
  assert.deepEqual(calls.created, []);
  assert.equal(record.discountCode, "FADI15");
});

test("an existing Shopify 15% code is linked and not created again", async () => {
  const calls = client({
    FADI15: node({ id: "gid://shopify/DiscountCodeNode/1729027834078" }),
  });
  const record = creator();
  await ensureCreatorDiscount(record, calls);
  assert.deepEqual(calls.created, []);
  assert.equal(record.discountCode, "FADI15");
  assert.equal(record.discountId, "gid://shopify/DiscountCodeNode/1729027834078");
  assert.equal(record.discountError, undefined);
});

test("a taken code that is not 15% off everything uses the next suffix", async () => {
  const calls = client({ FADI15: "other" });
  const record = creator();
  await ensureCreatorDiscount(record, calls);
  assert.deepEqual(calls.created, ["fadi:FADI15A"]);
  assert.equal(record.discountCode, "FADI15A");
});

test("a create race that lands on our 15% code is linked", async () => {
  const calls = client();
  const original = calls.create.bind(calls);
  calls.create = async (code, handle) => {
    if (code === "FADI15") {
      await original(code, handle);
      calls.created.pop();
      throw new DiscountCodeTakenError("taken");
    }
    return original(code, handle);
  };
  const record = creator();
  await ensureCreatorDiscount(record, calls);
  assert.equal(record.discountCode, "FADI15");
  assert.deepEqual(calls.created, []);
});

test("a Shopify error is stored and does not throw, so approval can still save", async () => {
  const failing: DiscountClient = {
    async create() {
      throw new Error("Shopify is down");
    },
    async get() {
      return null;
    },
    async lookup() {
      return null;
    },
    async rename() {
      throw new Error("no");
    },
  };
  const record = creator();
  const changed = await attachDesignerDiscount(record, failing);
  assert.equal(changed, true);
  assert.equal(record.status, "approved");
  assert.equal(record.discountCode, undefined);
  assert.equal(record.discountError, "Shopify is down");
  assert.equal(
    await attachDesignerDiscount(creator({ status: "pending" as CreatorStatus }), failing),
    false,
  );
});

test("a handle change keeps a used code and renames an unused one", async () => {
  const used = client({
    FADI15: node({ id: "gid://shopify/DiscountCodeNode/1", usageCount: 4 }),
  });
  const kept = creator({
    discountCode: "FADI15",
    discountId: "gid://shopify/DiscountCodeNode/1",
    handle: "fadi2",
  });
  await ensureCreatorDiscount(kept, used);
  assert.equal(kept.discountCode, "FADI15");
  assert.deepEqual(used.renamed, []);

  const fresh = client({
    FADI15: node({ id: "gid://shopify/DiscountCodeNode/1", usageCount: 0 }),
  });
  const renamed = creator({
    discountCode: "FADI15",
    discountId: "gid://shopify/DiscountCodeNode/1",
    handle: "fadi2",
  });
  await ensureCreatorDiscount(renamed, fresh);
  assert.equal(renamed.discountCode, "FADI215");
  assert.deepEqual(fresh.renamed, ["gid://shopify/DiscountCodeNode/1:FADI215"]);
});

test("only an approved designer with a handle still needs a code", () => {
  assert.equal(needsDesignerDiscount(creator()), true);
  assert.equal(needsDesignerDiscount(creator({ status: "pending" })), false);
  assert.equal(needsDesignerDiscount(creator({ handle: null })), false);
  assert.equal(
    needsDesignerDiscount(
      creator({ discountCode: "FADI15", discountId: "gid://shopify/DiscountCodeNode/1" }),
    ),
    false,
  );
  assert.equal(
    needsDesignerDiscount(
      creator({
        discountCode: "FADI15",
        discountError: "Shopify is down",
        discountId: "gid://shopify/DiscountCodeNode/1",
      }),
    ),
    true,
  );
});

test("code uses count orders, not lines, and are separate from commission", () => {
  const lines = [
    { discountCodes: ["fadi15"], netUsd: 20, orderId: "o1", refundedUsd: 5 },
    { discountCodes: ["FADI15", "FREESHIP"], netUsd: 10, orderId: "o1", refundedUsd: 0 },
    { discountCodes: ["FADI15"], netUsd: 8, orderId: "o2", refundedUsd: 0 },
    { discountCodes: ["TENTEN"], netUsd: 100, orderId: "o3", refundedUsd: 0 },
  ];
  assert.deepEqual(referralFromLines(lines, "FADI15"), { codeNetSales: 33, codeUses: 2 });
  assert.deepEqual(referralFromLines(lines, undefined), { codeNetSales: 0, codeUses: 0 });
});

test("the share sentence is the same in English and Arabic", () => {
  const key = "Get 15% off at Shirtat with my code {code} — {url}";
  assert.equal(
    translate("en", key, { code: "FADI15", url: "https://shirtat.co" }),
    "Get 15% off at Shirtat with my code FADI15 — https://shirtat.co",
  );
  assert.equal(
    translate("ar", key, { code: "FADI15", url: "https://shirtat.co" }),
    "احصل على خصم 15٪ في شيرتات باستخدام رمزي FADI15 — https://shirtat.co",
  );
});
