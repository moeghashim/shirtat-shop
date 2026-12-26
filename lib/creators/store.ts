import { createHash, randomUUID } from "node:crypto";

import { del, get, list, put } from "@vercel/blob";

import { type LedgerSale, isRecordedPayoutMethod } from "./ledger";
import { mergePayouts } from "./ledger-history";
import type { CreatorPayout, CreatorRecord, UserRecord } from "./types";

const ACCESS = "private" as const;

function emailKey(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

async function readJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: ACCESS, useCache: false });
  if (!result || !result.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as T;
}

async function writeJson(pathname: string, data: unknown): Promise<void> {
  await put(pathname, JSON.stringify(data), {
    access: ACCESS,
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export function newId(): string {
  return randomUUID();
}

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  return readJson<UserRecord>(`users/${emailKey(email)}.json`);
}

export async function saveUser(user: UserRecord): Promise<void> {
  await writeJson(`users/${emailKey(user.email)}.json`, user);
}

export async function getCreator(id: string): Promise<CreatorRecord | null> {
  const creator = await readJson<CreatorRecord>(`creators/${id}.json`);
  if (!creator) return null;
  return applyPayoutRecords(creator);
}

export async function saveCreator(creator: CreatorRecord): Promise<void> {
  const recorded = await listPayoutRecords(creator.id);
  const payouts = mergePayouts(creator.payouts ?? [], recorded);
  await writeJson(`creators/${creator.id}.json`, {
    ...creator,
    ...(payouts.length > 0 ? { payouts } : {}),
    updatedAt: new Date().toISOString(),
  });
}

async function mapInBatches<T, R>(
  items: readonly T[],
  size: number,
  read: (item: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = [];
  for (let index = 0; index < items.length; index += size) {
    out.push(...(await Promise.all(items.slice(index, index + size).map((item) => read(item)))));
  }
  return out;
}

/** Creator JSON files only. Storefront directory reads skip payout files. */
export async function listCreatorRecords(): Promise<CreatorRecord[]> {
  const out: CreatorRecord[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "creators/", cursor, limit: 1000 });
    const records = await mapInBatches(page.blobs, 8, (blob) =>
      readJson<CreatorRecord>(blob.pathname),
    );
    out.push(...records.filter((record): record is CreatorRecord => record !== null));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listCreators(): Promise<CreatorRecord[]> {
  const records = await listCreatorRecords();
  return mapInBatches(records, 8, (record) => applyPayoutRecords(record));
}

export async function uploadDesignFile(
  creatorId: string,
  file: File,
): Promise<{ contentType: string; name: string; pathname: string; size: number }> {
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80) || "design";
  const pathname = `uploads/${creatorId}/${Date.now()}-${safe}`;
  const blob = await put(pathname, file, {
    access: ACCESS,
    addRandomSuffix: true,
    contentType: file.type,
  });
  return { contentType: file.type, name: file.name, pathname: blob.pathname, size: file.size };
}

export async function readUpload(pathname: string) {
  return get(pathname, { access: ACCESS });
}

/** Deletes a user, their creator record and uploads (used for test cleanup and account removal). */
export async function deleteCreatorAndUser(creator: CreatorRecord): Promise<void> {
  const [uploads, payouts, sales] = await Promise.all([
    listPaths(`uploads/${creator.id}/`),
    listPaths(`creator-payouts/${creator.id}/`),
    listPaths(`creator-sales/${creator.id}/`),
  ]);
  const paths = [
    `creators/${creator.id}.json`,
    `users/${emailKey(creator.email)}.json`,
    ...uploads,
    ...payouts,
    ...sales,
  ];
  await del(paths);
}

function payoutPath(creatorId: string, payoutId: string): string {
  return `creator-payouts/${creatorId}/${payoutId}.json`;
}

function salePath(creatorId: string, saleId: string): string {
  const hash = createHash("sha256").update(saleId).digest("hex");
  return `creator-sales/${creatorId}/${hash}.json`;
}

async function listPaths(prefix: string): Promise<string[]> {
  const paths: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    for (const blob of page.blobs) paths.push(blob.pathname);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return paths;
}

function isPayout(value: unknown): value is CreatorPayout {
  if (!value || typeof value !== "object") return false;
  const payout = value as CreatorPayout;
  return (
    typeof payout.id === "string" &&
    payout.id.length > 0 &&
    typeof payout.method === "string" &&
    isRecordedPayoutMethod(payout.method) &&
    typeof payout.amountUsd === "number" &&
    typeof payout.paidAt === "string"
  );
}

function isSale(value: unknown): value is LedgerSale {
  if (!value || typeof value !== "object") return false;
  const sale = value as LedgerSale;
  return typeof sale.id === "string" && sale.id.length > 0 && typeof sale.orderedAt === "string";
}

/** One payout file. A later save of the designer record cannot erase it. */
export async function savePayoutRecord(creatorId: string, payout: CreatorPayout): Promise<void> {
  await writeJson(payoutPath(creatorId, payout.id), payout);
}

export async function listPayoutRecords(creatorId: string): Promise<CreatorPayout[]> {
  const paths = await listPaths(`creator-payouts/${creatorId}/`);
  const records = await mapInBatches(paths, 8, (path) => readJson<CreatorPayout>(path));
  return records.filter((record): record is CreatorPayout => isPayout(record));
}

async function applyPayoutRecords(creator: CreatorRecord): Promise<CreatorRecord> {
  const recorded = await listPayoutRecords(creator.id);
  if (recorded.length === 0) return creator;
  return { ...creator, payouts: mergePayouts(creator.payouts ?? [], recorded) };
}

/** One observed order line. Rewriting the designer file does not remove it. */
export async function saveObservedSale(creatorId: string, sale: LedgerSale): Promise<void> {
  await writeJson(salePath(creatorId, sale.id), sale);
}

export async function listObservedSales(creatorId: string): Promise<LedgerSale[]> {
  const paths = await listPaths(`creator-sales/${creatorId}/`);
  const records = await mapInBatches(paths, 8, (path) => readJson<LedgerSale>(path));
  return records.filter((record): record is LedgerSale => isSale(record));
}

export interface QueuedEmail {
  createdAt: string;
  creatorId: string;
  html: string;
  id: string;
  sentAt?: string;
  sentFrom?: string;
  status: "queued" | "sent" | "cancelled";
  subject: string;
  text: string;
  to: string;
}

/** Outgoing emails waiting to be sent from the Grok Bot inbox by a routine (no SMTP/API available). */
export async function queueEmail(email: QueuedEmail): Promise<void> {
  await writeJson(`email-queue/${email.id}.json`, email);
}

export async function getQueuedEmail(id: string): Promise<QueuedEmail | null> {
  return readJson<QueuedEmail>(`email-queue/${id}.json`);
}

export async function listQueuedEmails(): Promise<QueuedEmail[]> {
  const out: QueuedEmail[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "email-queue/", cursor, limit: 1000 });
    for (const blob of page.blobs) {
      const record = await readJson<QueuedEmail>(blob.pathname);
      if (record) out.push(record);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Cancels any still-queued emails for a creator (on resend or deletion). */
export async function cancelQueuedEmails(creatorId: string): Promise<void> {
  for (const e of await listQueuedEmails()) {
    if (e.creatorId === creatorId && e.status === "queued")
      await queueEmail({ ...e, status: "cancelled" });
  }
}

export async function deleteQueuedEmails(creatorId: string): Promise<void> {
  const ids = (await listQueuedEmails())
    .filter((e) => e.creatorId === creatorId || e.creatorId === `reset:${creatorId}`)
    .map((e) => `email-queue/${e.id}.json`);
  if (ids.length) await del(ids);
}

export interface ResetToken {
  email: string;
  expiresAt: string;
  uid: string;
}

function tokenKey(raw: string): string {
  return `resets/${createHash("sha256").update(raw).digest("hex")}.json`;
}

export async function saveResetToken(raw: string, token: ResetToken): Promise<void> {
  await writeJson(tokenKey(raw), token);
}

/** Returns and deletes (single use) a valid reset token. */
export async function consumeResetToken(raw: string): Promise<ResetToken | null> {
  const key = tokenKey(raw);
  const token = await readJson<ResetToken>(key).catch(() => null);
  if (!token) return null;
  await del(key);
  return new Date(token.expiresAt).getTime() > Date.now() ? token : null;
}

export async function peekResetToken(raw: string): Promise<ResetToken | null> {
  const token = await readJson<ResetToken>(tokenKey(raw)).catch(() => null);
  return token && new Date(token.expiresAt).getTime() > Date.now() ? token : null;
}

interface AdminPasswordFile {
  hash: string;
  passwordChangedAt?: string;
  updatedAt?: string;
}

async function readAdminPassword(): Promise<AdminPasswordFile | null> {
  return readJson<AdminPasswordFile>("admin/password.json").catch(() => null);
}

/** Admin password set through reset/change; overrides ADMIN_PASSWORD_HASH when present. */
export async function getAdminPasswordHash(): Promise<string | null> {
  return (await readAdminPassword())?.hash ?? null;
}

/** Absent until the next password change, so sessions issued before that stay valid. */
export async function getAdminPasswordChangedAt(): Promise<string | null> {
  return (await readAdminPassword())?.passwordChangedAt ?? null;
}

export async function setAdminPasswordHash(hash: string): Promise<void> {
  const passwordChangedAt = new Date().toISOString();
  await writeJson("admin/password.json", {
    hash,
    passwordChangedAt,
    updatedAt: passwordChangedAt,
  });
}
