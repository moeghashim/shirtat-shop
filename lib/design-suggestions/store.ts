import { randomUUID } from "node:crypto";

import { BlobNotFoundError, get, list, put } from "@vercel/blob";

import type { DesignSuggestion, DesignSuggestionFilters } from "./index";
import { isSuggestionId, isSuggestionImagePath, normalizeSuggestion } from "./index";
import { mergeSuggestionSeeds, seedById } from "./seed";

const ACCESS = "private" as const;
const PREFIX = "design-suggestions/";

function recordPath(id: string): string {
  return `${PREFIX}${id}.json`;
}

async function readJson(pathname: string): Promise<DesignSuggestion | null> {
  let result: Awaited<ReturnType<typeof get>>;
  try {
    result = await get(pathname, { access: ACCESS, useCache: false });
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
  if (!result?.stream) return null;
  const raw = JSON.parse(await new Response(result.stream).text()) as Record<string, unknown>;
  return normalizeSuggestion(raw);
}

async function writeJson(pathname: string, data: unknown): Promise<void> {
  await put(pathname, JSON.stringify(data), {
    access: ACCESS,
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
    contentType: "application/json",
  });
}

export function newSuggestionId(): string {
  return randomUUID();
}

export async function getSuggestion(id: string): Promise<DesignSuggestion | null> {
  if (!isSuggestionId(id)) return null;
  const stored = await readJson(recordPath(id));
  if (stored) return stored;
  return seedById(id);
}

export async function saveSuggestion(suggestion: DesignSuggestion): Promise<void> {
  await writeJson(recordPath(suggestion.id), suggestion);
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

async function listStoredSuggestions(): Promise<DesignSuggestion[]> {
  const out: DesignSuggestion[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000, prefix: PREFIX });
    const records = await mapInBatches(page.blobs, 8, (blob) =>
      blob.pathname.endsWith(".json") ? readJson(blob.pathname) : Promise.resolve(null),
    );
    for (const record of records) {
      if (record) out.push(record);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

function matchesFilters(record: DesignSuggestion, filters: DesignSuggestionFilters): boolean {
  if (filters.approvalStatus && record.approvalStatus !== filters.approvalStatus) return false;
  if (filters.designStatus && record.designStatus !== filters.designStatus) return false;
  if (filters.category && record.category !== filters.category) return false;
  if (filters.dialect && record.dialect !== filters.dialect) return false;
  return true;
}

export async function listSuggestions(
  filters: DesignSuggestionFilters = {},
): Promise<DesignSuggestion[]> {
  return mergeSuggestionSeeds(await listStoredSuggestions()).filter((record) =>
    matchesFilters(record, filters),
  );
}

export async function uploadSuggestionImage(
  suggestionId: string,
  file: File,
): Promise<{ contentType: string; name: string; pathname: string; size: number }> {
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-80) || "design";
  const pathname = `uploads/design-suggestions/${suggestionId}/${Date.now()}-${safe}`;
  const blob = await put(pathname, file, {
    access: ACCESS,
    addRandomSuffix: true,
    contentType: file.type,
  });
  return { contentType: file.type, name: file.name, pathname: blob.pathname, size: file.size };
}

export async function readSuggestionUpload(pathname: string) {
  if (!isSuggestionImagePath(pathname)) return null;
  return get(pathname, { access: ACCESS });
}
