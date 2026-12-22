import { suggestCategory } from "@/lib/catalog/categorize";
import { SUPPLIER, baseCost, catalogProduct, priceForType } from "@/lib/catalog/pricing";
import { ensureVariantImages } from "@/lib/catalog/shopify-media";
import { CATEGORIES, getCategory } from "@/lib/collections/categories";
import { discountAdminUrl, needsDesignerDiscount } from "@/lib/creators/discount-code";
import {
  attachCreatorDiscount,
  readDiscountUsage,
  shopHandleFromDomain,
} from "@/lib/creators/discount-shopify";
import { getCreatorEarnings, getOrderLines, type OrderLine } from "@/lib/creators/earnings";
import { sendApprovalEmail } from "@/lib/creators/email";
import {
  buildDesignerLedger,
  earningsByDesign,
  matchesRecordedPayout,
  parsePayoutInput,
  recordablePayoutUsd,
  recordedPayoutCopy,
} from "@/lib/creators/ledger";
import { salesForLedger } from "@/lib/creators/ledger-records";
import { PRODUCT_TYPES, designProductTypeIds, getProductType } from "@/lib/creators/product-types";
import { waitingDesigns } from "@/lib/creators/review-inbox";
import { designerReviewEmailEnabled } from "@/lib/creators/review-status";
import { archiveProduct, createDraftProduct, publishProduct } from "@/lib/creators/shopify-admin";
import {
  deleteCreatorAndUser,
  deleteQueuedEmails,
  getCreator,
  listCreators,
  listQueuedEmails,
  newId,
  uploadDesignFile,
  saveCreator,
  savePayoutRecord,
} from "@/lib/creators/store";
import { CREATOR_TERMS } from "@/lib/creators/terms";
import { issueDetailsToken, siteUrl } from "@/lib/creators/tokens";
import type {
  CreatorPayout,
  CreatorRecord,
  DesignRecord,
  TierOverride,
} from "@/lib/creators/types";
import { SHIRTAT_DESIGNER, designerHandleFromTags } from "@/lib/designers";
import { avatarOf, initialsOf } from "@/lib/designers/server";

import type {
  AdminActionResult,
  AdminCreator,
  DesignerLedgerView,
  DesignerOp,
  DesignersView,
  PerformanceRow,
  StoreSaleDay,
  StoreSalesView,
} from "./types";

/**
 * Owner-only designer administration. Called only from the signed /api/internal/admin routes;
 * the admin app (admin.shirtat.co) is the UI. Logic and behaviour match the former
 * storefront /admin/creators page and its server actions.
 */

const DESIGN_MAX_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = ["image/png", "image/jpeg"];

function str(form: FormData, key: string, max = 2000): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function ok(code: string, detail?: string): AdminActionResult {
  return detail ? { code, detail, ok: true } : { code, ok: true };
}

function fail(code: string, detail?: string): AdminActionResult {
  return detail ? { code, detail, ok: false } : { code, ok: false };
}

const day = (iso?: string) => (iso ? iso.slice(0, 10) : "");

function ledgerView(
  creator: CreatorRecord,
  ledger: ReturnType<typeof buildDesignerLedger>,
  sales: Parameters<typeof earningsByDesign>[0]["sales"],
  salesKnown: boolean,
): DesignerLedgerView {
  const byDesign = earningsByDesign({
    designs: creator.designs ?? [],
    rate: ledger.rate,
    sales,
  });
  return {
    ...ledger,
    creatorId: creator.id,
    designs: byDesign.rows.map((row) => ({ ...row, creatorId: creator.id })),
    handle: creator.handle ?? "",
    name: creator.name,
    salesKnown,
    untiedCommissionUsd: byDesign.untiedCommissionUsd,
    untiedUnits: byDesign.untiedUnits,
  };
}

function storeSalesFromLines(
  lines: OrderLine[] | null,
  designerHandles: ReadonlySet<string>,
): StoreSalesView {
  if (!lines) return { days: [], salesUnavailable: true };
  const days = new Map<string, StoreSaleDay>();
  for (const line of lines) {
    const date = new Date(line.createdAt).toISOString().slice(0, 10);
    const units = line.quantity - line.refundedQty;
    const handle = designerHandleFromTags(line.tags);
    const house = !handle || handle === SHIRTAT_DESIGNER.handle || !designerHandles.has(handle);
    const daySales = days.get(date) ?? { date, houseUnits: 0, units: 0 };
    daySales.units += units;
    if (house) daySales.houseUnits += units;
    days.set(date, daySales);
  }
  return {
    days: [...days.values()].sort((left, right) => left.date.localeCompare(right.date)),
    salesUnavailable: false,
  };
}

async function performance(creators: CreatorRecord[]): Promise<{
  ledgers: DesignerLedgerView[];
  rows: PerformanceRow[];
  salesUnavailable: boolean;
  storeSales: StoreSalesView;
}> {
  const lines = await getOrderLines().catch(() => null);
  const designerHandles = new Set(
    creators.flatMap((creator) =>
      creator.status === "approved" && creator.handle && creator.handle !== SHIRTAT_DESIGNER.handle
        ? [creator.handle]
        : [],
    ),
  );
  const now = new Date();
  const built = await Promise.all(
    creators.map(async (c) => {
      const e =
        c.status === "approved" && lines
          ? await getCreatorEarnings(c, lines).catch(() => null)
          : null;
      const tier = e?.tier === "top" ? "top" : "standard";
      const approved = c.status === "approved";
      const windowSales = !approved || lines === null ? null : (e?.sales ?? []);
      const sales = approved ? await salesForLedger(c.id, windowSales) : [];
      const salesKnown = (lines !== null && e !== null) || sales.length > 0;
      const ledger = buildDesignerLedger({
        now,
        payouts: c.payouts ?? [],
        rate: e?.rate || CREATOR_TERMS.baseRate,
        sales,
        tier,
      });
      const designs = c.designs ?? [];
      const row: PerformanceRow = {
        code: c.discountCode ?? "",
        codeNet: e?.codeNetSales ?? 0,
        codeUses: e?.codeUses ?? 0,
        designsLive: designs.filter((d) => d.status === "published").length,
        designsRejected: designs.filter((d) => d.status === "rejected").length,
        designsSubmitted: designs.length,
        earnings: salesKnown ? ledger.earnedUsd : 0,
        handle: c.handle ?? "",
        id: c.id,
        lastSignIn: day(c.lastSignInAt),
        lastUpload: day(
          designs
            .map((d) => d.createdAt)
            .sort()
            .pop(),
        ),
        name: c.name,
        net60: e?.netSales ?? 0,
        netQtd: e?.quarterNet ?? 0,
        payable: salesKnown ? ledger.payableUsd : 0,
        pending: salesKnown ? ledger.pendingUsd : 0,
        rate: e?.rate ?? 0,
        refunds: salesKnown ? ledger.refundsUsd : 0,
        status: c.status,
        tier: e?.tier ?? "",
        units60: e?.units ?? 0,
        unitsQtd: e?.quarterUnits ?? 0,
      };
      const view = approved ? ledgerView(c, ledger, sales, salesKnown) : null;
      return { row, salesKnown, view };
    }),
  );
  return {
    ledgers: built.flatMap((item) => (item.view ? [item.view] : [])),
    rows: built.map((item) => item.row),
    salesUnavailable: lines === null && built.every((item) => !item.salesKnown),
    storeSales: storeSalesFromLines(lines, designerHandles),
  };
}

/** Designers, sales and the email queue. Missing follower codes are created or linked first. */
export async function readDesignersView(): Promise<DesignersView> {
  const [creators, queue] = await Promise.all([listCreators(), listQueuedEmails()]);
  await linkMissingDiscountCodes(creators);
  const [sales, usage] = await Promise.all([
    performance(creators),
    readDiscountUsage(
      creators.flatMap((creator) => (creator.discountId ? [creator.discountId] : [])),
    ).catch(() => new Map<string, number>()),
  ]);
  const salesById = new Map(sales.rows.map((row) => [row.id, row]));
  const shop = shopHandleFromDomain();
  const latestEmail = new Map(
    queue.filter((e) => e.status !== "cancelled").map((e) => [e.creatorId, e]),
  );
  const waiting = waitingDesigns(creators);
  const view: AdminCreator[] = creators.map(({ designs, detailsToken, ...c }) => {
    const latest = latestEmail.get(c.id);
    const avatar = avatarOf({ ...c, designs, detailsToken });
    const row = salesById.get(c.id);
    return {
      ...c,
      avatarPath: avatar?.pathname ?? null,
      codeNet60: row?.codeNet ?? 0,
      codeUses60: row?.codeUses ?? 0,
      designs: (designs ?? []).map((d) => {
        const guess = suggestCategory(
          [d.title, d.descriptionEn, d.descriptionAr, ...d.tags].join(" "),
        );
        const productTypeIds = designProductTypeIds(d);
        const typeLabels = productTypeIds.map((id) => getProductType(id)?.labelEn ?? id);
        return {
          ...d,
          productTypeIds,
          suggestedCategoryId: d.categoryId ?? guess.categoryId,
          suggestedFrom: guess.matched,
          typeLabel: typeLabels.length > 0 ? typeLabels.join(", ") : null,
          typeLabels,
        };
      }),
      detailsTokenExpiresAt: detailsToken?.expiresAt ?? null,
      discountAdminUrl: c.discountId ? discountAdminUrl(c.discountId, shop) : null,
      discountUsageCount: c.discountId ? (usage.get(c.discountId) ?? null) : null,
      initials: initialsOf(c.details?.displayName || c.name),
      latestEmail: latest
        ? {
            sentAt: latest.sentAt ?? null,
            sentFrom: latest.sentFrom ?? null,
            status: latest.status,
          }
        : null,
    };
  });
  return {
    catalog: {
      categories: CATEGORIES.map((c) => ({ id: c.id, labelAr: c.labelAr, labelEn: c.labelEn })),
      productTypes: PRODUCT_TYPES.map((t) => {
        const product = catalogProduct(t.id);
        return {
          blueprint: product?.blueprint ?? null,
          colors: t.colors.map((c) => c.en),
          cost: baseCost(t.id) ?? null,
          id: t.id,
          labelEn: t.labelEn,
          noteAr: t.noteAr ?? null,
          noteEn: t.noteEn ?? null,
          pricing: t.manual ? "manual" : product?.retail ? "fixed" : "markup",
          retail: priceForType(t.id) ?? t.basePrice,
        };
      }),
      supplierName: SUPPLIER.name,
    },
    counts: {
      approved: creators.filter((c) => c.status === "approved").length,
      pending: creators.filter((c) => c.status === "pending").length,
      queuedEmails: queue.filter((e) => e.status === "queued").length,
      total: creators.length,
      waiting: waiting.length,
    },
    creators: view,
    ledgers: sales.ledgers,
    performance: { rows: sales.rows, salesUnavailable: sales.salesUnavailable },
    storefrontUrl: siteUrl(),
    storeSales: sales.storeSales,
    waiting,
  };
}

/** Submitted designs that are not on a product yet. Reads creator records only. */
export async function readWaitingReviewCount(): Promise<number> {
  return waitingDesigns(await listCreators()).length;
}

async function linkMissingDiscountCodes(creators: CreatorRecord[]): Promise<void> {
  await Promise.all(
    creators.filter(needsDesignerDiscount).map(async (creator) => {
      try {
        if (await attachCreatorDiscount(creator)) await saveCreator(creator);
      } catch {
        creator.discountError ??= "Could not save the follower code";
      }
    }),
  );
}

/** Issues a fresh details link, emails it (when a provider is configured) and records the result. */
async function sendDetailsLink(creator: CreatorRecord): Promise<string> {
  const link = issueDetailsToken(creator);
  const result = await sendApprovalEmail(creator, link);
  creator.detailsEmail = { ...result, sentAt: new Date().toISOString() };
  creator.detailsLink = link;
  return link;
}

async function update(form: FormData): Promise<AdminActionResult> {
  const creator = await getCreator(str(form, "id", 80));
  if (!creator) return fail("notfound");
  const status = str(form, "status", 20);
  const tier = str(form, "tierOverride", 20) as TierOverride;
  const handle = str(form, "handle", 40).toLowerCase();
  if (handle && !/^[a-z0-9][a-z0-9-]{1,38}$/.test(handle)) return fail("handle");
  if (handle === "shirtat") return fail("taken");
  if (handle && handle !== creator.handle) {
    const taken = (await listCreators()).some((c) => c.id !== creator.id && c.handle === handle);
    if (taken) return fail("taken");
  }
  if (status === "approved" && !handle && !creator.handle) return fail("needhandle");
  if (status === "pending" || status === "approved" || status === "rejected") {
    if (status !== creator.status) creator.reviewedAt = new Date().toISOString();
    creator.status = status;
  }
  if (tier === "auto" || tier === "standard" || tier === "top") creator.tierOverride = tier;
  if (handle) creator.handle = handle;
  creator.hiddenFromDirectory = form.get("hidden") === "on";
  // A Shopify failure stays on the creator. Approval still saves.
  await attachCreatorDiscount(creator);
  const newlyApproved = creator.status === "approved" && !creator.detailsEmail && !creator.details;
  if (newlyApproved) await sendDetailsLink(creator);
  await saveCreator(creator);
  return newlyApproved
    ? ok("saved", `email ${creator.detailsEmail?.status ?? "failed"}`)
    : ok("saved");
}

async function retryCode(form: FormData): Promise<AdminActionResult> {
  const creator = await getCreator(str(form, "id", 80));
  if (!creator) return fail("notfound");
  if (creator.status !== "approved" || !creator.handle) return fail("needhandle");
  await attachCreatorDiscount(creator, { force: true });
  await saveCreator(creator);
  if (creator.discountCode && !creator.discountError) return ok("code", creator.discountCode);
  return fail("code", creator.discountError ?? "Could not create the follower code");
}

async function remove(form: FormData): Promise<AdminActionResult> {
  const creator = await getCreator(str(form, "id", 80));
  if (!creator) return fail("notfound");
  if (form.get("confirm") !== "delete") return fail("confirm");
  await deleteQueuedEmails(creator.id);
  await deleteCreatorAndUser(creator);
  return ok("deleted");
}

async function resend(form: FormData): Promise<AdminActionResult> {
  const creator = await getCreator(str(form, "id", 80));
  if (!creator || creator.status !== "approved") return fail("notfound");
  await sendDetailsLink(creator);
  await saveCreator(creator);
  const status = creator.detailsEmail?.status ?? "failed";
  return { code: `email:${status}`, ok: status === "sent" || status === "queued" };
}

async function findDesign(form: FormData) {
  const creator = await getCreator(str(form, "id", 80));
  const design = creator?.designs?.find((d) => d.id === str(form, "designId", 80));
  return creator && design ? { creator, design } : null;
}

async function createDraft(creator: CreatorRecord, design: DesignRecord): Promise<void> {
  try {
    const product = await createDraftProduct(creator, design);
    design.shopifyProductId = product.id;
    design.shopifyProductHandle = product.handle;
    design.status = "draft";
    design.error = product.imageWarning;
  } catch (e) {
    design.error = e instanceof Error ? e.message : "Could not create the Shopify draft";
  }
  design.updatedAt = new Date().toISOString();
}

async function designOp(form: FormData): Promise<AdminActionResult> {
  const found = await findDesign(form);
  if (!found) return fail("notfound");
  const { creator, design } = found;
  const op = str(form, "op", 20);
  let result = "saved";
  try {
    if (op === "draft" && !design.shopifyProductId) {
      await createDraft(creator, design);
      if (design.error) result = design.shopifyProductId ? "images" : "shopify";
    } else if (op === "publish" && design.applied?.some((a) => a.shopifyProductId)) {
      const blocked = await publishDrafts(design.applied);
      const stillDraft = design.applied.some((item) => item.status === "draft");
      design.status = stillDraft ? design.status : "published";
      design.error = blocked || undefined;
      if (blocked) result = "images";
    } else if (op === "publish" && design.shopifyProductId) {
      const warning = await ensureVariantImages(design.shopifyProductId);
      if (warning) {
        design.error = warning;
        result = "images";
      } else {
        await publishProduct(design.shopifyProductId);
        design.status = "published";
        design.error = undefined;
      }
    } else if (op === "approve") {
      design.reviewStatus = "approved";
      design.declineReason = undefined;
      design.reviewedAt = new Date().toISOString();
      result = "approved";
    } else if (op === "reject" || op === "decline") {
      if (design.shopifyProductId) await archiveProduct(design.shopifyProductId);
      for (const a of design.applied ?? []) {
        if (a.shopifyProductId && a.status !== "published") {
          await archiveProduct(a.shopifyProductId);
          a.status = "rejected";
        }
      }
      design.declineReason = str(form, "reason", 500) || undefined;
      design.error = undefined;
      design.reviewStatus = "declined";
      design.reviewedAt = new Date().toISOString();
      design.status = "rejected";
      result = "declined";
    }
  } catch (e) {
    design.error = e instanceof Error ? e.message : "Shopify request failed";
    result = "shopify";
  }
  if ((op === "approve" || op === "decline" || op === "reject") && designerReviewEmailEnabled()) {
    console.error("[design-review] designer email is flagged on, but no sender is configured");
  }
  design.updatedAt = new Date().toISOString();
  await saveCreator(creator);
  if (result === "approved") return ok("approved");
  if (result === "declined") return ok("declined");
  if (result === "saved") return ok("saved");
  if (result === "images") return fail("images", design.error);
  return fail("shopify");
}

/** Publishes drafts whose colours all have variant images. Returns the bilingual flag when one does not. */
async function publishDrafts(
  applied: NonNullable<DesignRecord["applied"]>,
): Promise<string | undefined> {
  const blocked: string[] = [];
  for (const item of applied) {
    if (!item.shopifyProductId || item.status !== "draft") continue;
    const warning = await ensureVariantImages(item.shopifyProductId);
    if (warning) {
      item.imageWarning = warning;
      blocked.push(`${item.typeId}: ${warning}`);
      continue;
    }
    item.imageWarning = undefined;
    await publishProduct(item.shopifyProductId);
    item.status = "published";
  }
  return blocked.length ? blocked.join(" ") : undefined;
}

/** Reads the owner's product picks: checked `types` plus `colors:<typeId>` per type. */
function readPicks(form: FormData): { colors: string[]; typeId: string }[] {
  return form
    .getAll("types")
    .filter((t): t is string => typeof t === "string")
    .map((typeId) => getProductType(typeId))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => {
      const allowed = new Set(t.colors.map((c) => c.en));
      const colors = form
        .getAll(`colors:${t.id}`)
        .filter((c): c is string => typeof c === "string" && allowed.has(c));
      return { colors: colors.length ? colors : [t.colors[0]!.en], typeId: t.id };
    });
}

function imageFile(value: FormDataEntryValue | null): File | null {
  return value && typeof value === "object" && "size" in value && value.size > 0 ? value : null;
}

/** Workflow C: apply a designer's submitted design to chosen products (drafts via workflow B). */
async function apply(form: FormData): Promise<AdminActionResult> {
  const found = await findDesign(form);
  if (!found) return fail("notfound");
  const { creator, design } = found;
  const picks = readPicks(form);
  const category = getCategory(str(form, "category", 40));
  if (!picks.length || !category || !creator.handle) return fail("picks");
  design.title = str(form, "title", 120) || design.title;
  design.categoryId = category.id;
  const { applyDesign } = await import("@/lib/catalog/workflow");
  const results = await applyDesign(
    {
      categoryId: category.id,
      descriptionAr: design.descriptionAr,
      descriptionEn: design.descriptionEn,
      designerHandle: creator.handle,
      designerName: creator.details?.displayName || creator.name,
      extraTags: design.tags,
      file: design.file,
      title: design.title,
    },
    picks,
  );
  design.applied = [...(design.applied ?? []), ...results];
  design.status = results.some((r) => r.status === "draft") ? "draft" : design.status;
  design.error =
    results.find((r) => r.error)?.error ?? results.find((r) => r.imageWarning)?.imageWarning;
  design.updatedAt = new Date().toISOString();
  await saveCreator(creator);
  if (results.some((r) => r.error)) return fail("shopify");
  const warning = results.find((r) => r.imageWarning)?.imageWarning;
  return warning ? fail("images", warning) : ok("applied");
}

/** Workflow B for our own (studio) designs or any approved designer, uploaded by the owner. */
async function create(form: FormData): Promise<AdminActionResult> {
  const picks = readPicks(form);
  const title = str(form, "title", 120);
  const category = getCategory(
    form.get("autoCategory") === "on"
      ? suggestCategory(
          [title, str(form, "descriptionEn", 2000), str(form, "descriptionAr", 2000)].join(" "),
        ).categoryId
      : str(form, "category", 40),
  );
  const file = imageFile(form.get("design"));
  if (!picks.length || !category || !title || !file) return fail("picks");
  if (!IMAGE_TYPES.includes(file.type) || file.size > DESIGN_MAX_BYTES) return fail("file");
  const { applyDesign, STUDIO_HANDLE } = await import("@/lib/catalog/workflow");
  const handle = str(form, "designer", 40) || STUDIO_HANDLE;
  const designer =
    handle === STUDIO_HANDLE
      ? null
      : (await listCreators()).find((c) => c.handle === handle && c.status === "approved");
  if (handle !== STUDIO_HANDLE && !designer) return fail("notfound");
  const stored = await uploadDesignFile(designer?.id ?? "studio", file);
  const poster = imageFile(form.get("posterFile"));
  const fileByType =
    poster && IMAGE_TYPES.includes(poster.type) && poster.size <= DESIGN_MAX_BYTES
      ? { print: await uploadDesignFile(designer?.id ?? "studio", poster) }
      : undefined;
  const results = await applyDesign(
    {
      categoryId: category.id,
      descriptionAr: str(form, "descriptionAr", 2000),
      descriptionEn: str(form, "descriptionEn", 2000),
      designerHandle: handle,
      designerName: designer ? designer.details?.displayName || designer.name : "Shirtat",
      file: stored,
      fileByType,
      title,
    },
    picks,
  );
  if (designer) {
    const now = new Date().toISOString();
    designer.designs = [
      {
        applied: results,
        categoryId: category.id,
        colors: [],
        createdAt: now,
        descriptionAr: str(form, "descriptionAr", 2000),
        descriptionEn: str(form, "descriptionEn", 2000),
        error:
          results.find((r) => r.error)?.error ?? results.find((r) => r.imageWarning)?.imageWarning,
        file: stored,
        id: newId(),
        productTypeId: "",
        productTypeIds: [],
        reviewStatus: "approved",
        status: results.some((r) => r.status === "draft") ? "draft" : "submitted",
        tags: [],
        title,
        updatedAt: now,
      },
      ...(designer.designs ?? []),
    ];
    await saveCreator(designer);
  }
  const failed = results.find((r) => r.error);
  if (failed?.error) return fail("shopify", failed.error.slice(0, 300));
  const warning = results
    .map((item) => item.imageWarning)
    .filter((item): item is string => Boolean(item))
    .join(" ");
  return warning ? fail("images", warning.slice(0, 500)) : ok("created", String(results.length));
}

const PAYOUT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Unpaid earned commission, including amounts still on hold. Unknown when Shopify and the stored sales are both missing. */
async function amountDue(creator: CreatorRecord): Promise<{ dueUsd: number; known: boolean }> {
  const lines = await getOrderLines().catch(() => null);
  const earnings = lines ? await getCreatorEarnings(creator, lines).catch(() => null) : null;
  const sales = await salesForLedger(
    creator.id,
    lines === null || !earnings ? null : earnings.sales,
  );
  const known = (lines !== null && earnings !== null) || sales.length > 0;
  const ledger = buildDesignerLedger({
    now: new Date(),
    payouts: creator.payouts ?? [],
    rate: earnings?.rate || CREATOR_TERMS.baseRate,
    sales,
    tier: earnings?.tier === "top" ? "top" : "standard",
  });
  return { dueUsd: known ? recordablePayoutUsd(ledger) : 0, known };
}

async function recordPayout(form: FormData): Promise<AdminActionResult> {
  const creator = await getCreator(str(form, "id", 80));
  if (!creator || creator.status !== "approved") return fail("notfound");
  const requested = str(form, "payoutId", 80);
  const existing = PAYOUT_ID.test(requested)
    ? (creator.payouts ?? []).find((payout) => payout.id === requested)
    : undefined;
  if (existing) {
    const replay = parsePayoutInput({
      amount: str(form, "amount", 20),
      method: str(form, "method", 20),
      paidAt: str(form, "paidAt", 10),
      reference: str(form, "reference", 500),
      today: new Date().toISOString().slice(0, 10),
    });
    return {
      code: replay.ok && matchesRecordedPayout(existing, replay.payout) ? "paid" : "paid-replay",
      detail: existing.id,
      ok: true,
      payout: recordedPayoutCopy(existing),
    };
  }
  const due = await amountDue(creator);
  if (!due.known) return fail("sales");
  const parsed = parsePayoutInput({
    amount: str(form, "amount", 20),
    dueUsd: due.dueUsd,
    method: str(form, "method", 20),
    paidAt: str(form, "paidAt", 10),
    reference: str(form, "reference", 500),
    today: new Date().toISOString().slice(0, 10),
  });
  if (!parsed.ok)
    return fail(parsed.code, parsed.code === "over" ? due.dueUsd.toFixed(2) : undefined);
  const payout: CreatorPayout = {
    ...parsed.payout,
    id: PAYOUT_ID.test(requested) ? requested : newId(),
    recordedAt: new Date().toISOString(),
  };
  await savePayoutRecord(creator.id, payout);
  const fresh = await getCreator(creator.id);
  if (fresh) await saveCreator(fresh);
  return ok("paid", payout.id);
}

const OPS: Record<DesignerOp, (form: FormData) => Promise<AdminActionResult>> = {
  apply,
  code: retryCode,
  create,
  delete: remove,
  design: designOp,
  payout: recordPayout,
  resend,
  update,
};

export function isDesignerOp(value: unknown): value is DesignerOp {
  return typeof value === "string" && Object.hasOwn(OPS, value);
}

export async function runDesignerOp(op: DesignerOp, form: FormData): Promise<AdminActionResult> {
  return OPS[op](form);
}
