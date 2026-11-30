import { randomUUID } from "node:crypto";

import { BlobNotFoundError, BlobPreconditionFailedError, del, get, list, put } from "@vercel/blob";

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

interface DesignAlertLock {
  token: string;
  until: number;
}

function lostLock(error: unknown): boolean {
  if (error instanceof BlobPreconditionFailedError) return true;
  const message = error instanceof Error ? error.message : "";
  return /already exists/i.test(message);
}

async function readLock(
  pathname: string,
): Promise<{ etag: string; lock: DesignAlertLock | null } | null> {
  try {
    const result = await get(pathname, { access: ACCESS, useCache: false });
    if (!result?.stream || !result.blob.etag) return null;
    let lock: DesignAlertLock | null = null;
    try {
      const parsed = JSON.parse(await new Response(result.stream).text()) as DesignAlertLock;
      if (parsed.token && parsed.until) lock = parsed;
    } catch {
      lock = null;
    }
    return { etag: result.blob.etag, lock };
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

/**
 * One flusher owns a designer. A missing lock is created without overwrite;
 * an expired lock is replaced only when its ETag still matches.
 */
async function claim(creatorId: string): Promise<{ etag: string; token: string } | null> {
  const pathname = `${LOCK_PREFIX}${creatorId}.json`;
  const token = randomUUID();
  const body = JSON.stringify({ token, until: Date.now() + 90_000 });
  const current = await readLock(pathname);
  if (current?.lock && current.lock.until > Date.now()) return null;
  try {
    const written = await put(pathname, body, {
      access: ACCESS,
      addRandomSuffix: false,
      allowOverwrite: Boolean(current),
      cacheControlMaxAge: 60,
      contentType: "application/json",
      ...(current ? { ifMatch: current.etag } : {}),
    });
    return written.etag ? { etag: written.etag, token } : null;
  } catch (error) {
    if (lostLock(error)) return null;
    throw error;
  }
}

async function release(creatorId: string, etag: string): Promise<void> {
  await del(`${LOCK_PREFIX}${creatorId}.json`, { ifMatch: etag }).catch((error: unknown) => {
    if (error instanceof BlobPreconditionFailedError) return;
    throw error;
  });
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
  const claimed = await claim(creatorId);
  if (!claimed) return { failed: false, sent: 0 };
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
    await release(creatorId, claimed.etag).catch(() => undefined);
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
