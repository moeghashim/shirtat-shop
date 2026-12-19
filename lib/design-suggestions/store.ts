import { randomUUID } from "node:crypto";

import { get, list, put } from "@vercel/blob";

import type { DesignSuggestion, DesignSuggestionFilters } from "./index";
import { isSuggestionId, isSuggestionImagePath } from "./index";
import { mergeSuggestionSeeds, seedById } from "./seed";

const ACCESS = "private" as const;
const PREFIX = "design-suggestions/";

function recordPath(id: string): string {
  return `${PREFIX}${id}.json`;
}

async function readJson<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { access: ACCESS, useCache: false });
  if (!result?.stream) return null;
  return JSON.parse(await new Response(result.stream).text()) as T;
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
  try {
    const stored = await readJson<DesignSuggestion>(recordPath(id));
    if (stored) return stored;
  } catch {
    // fall through to seed
  }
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
      blob.pathname.endsWith(".json")
        ? readJson<DesignSuggestion>(blob.pathname)
        : Promise.resolve(null),
    );
    for (const record of records) {
      if (record) out.push(record);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out;
}

export async function listSuggestions(
  filters: DesignSuggestionFilters = {},
): Promise<DesignSuggestion[]> {
  let stored: DesignSuggestion[] = [];
  try {
    stored = await listStoredSuggestions();
  } catch {
    // Blob unavailable: still serve seeded designs so the approval queue is usable.
    stored = [];
  }
  const merged = mergeSuggestionSeeds(stored);
  return merged.filter((record) => {
    if (filters.status && record.status !== filters.status) return false;
    if (filters.category && record.category !== filters.category) return false;
    return true;
  });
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
