import { randomUUID } from "node:crypto";

import { del, get, list, put } from "@vercel/blob";

import { adminDesignersUrl } from "@/lib/admin-api/urls";

import { sendOpsEmail } from "./email";
import {
  type DesignAlertNote,
  type DueAlertBatch,
  dueAlertBatches,
  reviewAlertMessage,
} from "./review-alerts";

const ACCESS = "private" as const;
const PENDING_PREFIX = "design-alerts/pending/";
const LOCK_PREFIX = "design-alerts/locks/";

function safeId(value: string): string | null {
  return /^[\w-]{1,80}$/.test(value) ? value : null;
}

async function readJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: ACCESS, useCache: false });
  if (!result?.stream) return null;
  const text = await new Response(result.stream).text();
  return JSON.parse(text) as T;
}

async function writeJson(pathname: string, data: unknown): Promise<void> {
  await put(pathname, JSON.stringify(data), {
    access: ACCESS,
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
    contentType: "application/json",
  });
}

async function listNotes(
  creatorId: string,
): Promise<{ note: DesignAlertNote; pathname: string }[]> {
  const prefix = `${PENDING_PREFIX}${creatorId}/`;
  const out: { note: DesignAlertNote; pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000, prefix });
    for (const blob of page.blobs) {
      const note = await readJson<DesignAlertNote>(blob.pathname).catch(() => null);
      if (note?.designId && note.creatorId) out.push({ note, pathname: blob.pathname });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

async function creatorIds(): Promise<string[]> {
  const ids = new Set<string>();
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000, prefix: PENDING_PREFIX });
    for (const blob of page.blobs) {
      const creatorId = blob.pathname.slice(PENDING_PREFIX.length).split("/")[0] ?? "";
      if (safeId(creatorId)) ids.add(creatorId);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return [...ids];
}

async function claim(creatorId: string): Promise<string | null> {
  const pathname = `${LOCK_PREFIX}${creatorId}.json`;
  const existing = await readJson<{ until?: number }>(pathname).catch(() => null);
  if (existing?.until && existing.until > Date.now()) return null;
  const token = randomUUID();
  await writeJson(pathname, { token, until: Date.now() + 90_000 });
  const current = await readJson<{ token?: string }>(pathname);
  return current?.token === token ? token : null;
}

async function release(creatorId: string, token: string): Promise<void> {
  const pathname = `${LOCK_PREFIX}${creatorId}.json`;
  const current = await readJson<{ token?: string }>(pathname).catch(() => null);
  if (current?.token === token) await del(pathname);
}

async function sendBatch(batch: DueAlertBatch): Promise<boolean> {
  const message = reviewAlertMessage({
    count: batch.designIds.length,
    designerName: batch.designerName,
    inboxUrl: `${adminDesignersUrl()}#waiting-for-review`,
  });
  const result = await sendOpsEmail(message);
  if (result.status === "sent") {
    console.info(`[design-alerts] sent ${batch.designIds.length} for ${batch.creatorId}`);
    return true;
  }
  console.info(`[design-alerts] ${result.status} for ${batch.creatorId}`);
  return false;
}

async function flushCreator(
  creatorId: string,
  nowMs: number,
): Promise<{ failed: boolean; sent: number }> {
  const token = await claim(creatorId);
  if (!token) return { failed: false, sent: 0 };
  let sent = 0;
  try {
    const stored = await listNotes(creatorId);
    const { due } = dueAlertBatches(
      stored.map((item) => item.note),
      nowMs,
    );
    for (const batch of due) {
      if (!batch.designIds.length) continue;
      const ok = await sendBatch(batch);
      if (!ok) return { failed: true, sent };
      const paths = batch.designIds.flatMap((designId) => {
        const match = stored.find((item) => item.note.designId === designId);
        return match ? [match.pathname] : [];
      });
      if (paths.length) await del(paths);
      sent += 1;
    }
    return { failed: false, sent };
  } finally {
    await release(creatorId, token).catch(() => undefined);
  }
}

/**
 * Records a designer upload outside the creator record.
 * A concurrent publish can update creators/<id>.json without losing this note.
 */
export async function recordDesignSubmission(note: DesignAlertNote): Promise<void> {
  const creatorId = safeId(note.creatorId);
  const designId = safeId(note.designId);
  if (!creatorId || !designId) return;
  await writeJson(`${PENDING_PREFIX}${creatorId}/${designId}.json`, {
    createdAt: note.createdAt,
    creatorId,
    designId,
    designerName: note.designerName.trim().slice(0, 200) || "A designer",
  });
  await flushCreator(creatorId, Date.now());
}

/** Sends every window that has elapsed. Called by the review-alert cron. */
export async function flushDueDesignAlerts(
  nowMs = Date.now(),
): Promise<{ failed: number; sent: number }> {
  let failed = 0;
  let sent = 0;
  for (const creatorId of await creatorIds()) {
    const result = await flushCreator(creatorId, nowMs);
    sent += result.sent;
    if (result.failed) failed += 1;
  }
  return { failed, sent };
}
