import { desc, eq } from "drizzle-orm";

import { adsFunnelSnapshots } from "../../db/ads-funnel-schema.ts";
import { getDatabase } from "../../db/client.server.ts";
import { type FunnelSnapshot, parseFunnelSnapshot } from "./schema.ts";

export interface StoredFunnelSnapshot {
  asOf: string;
  payload: FunnelSnapshot;
  updatedAt: string;
}

export async function upsertFunnelSnapshot(
  input: unknown,
): Promise<{ ok: true; snapshot: StoredFunnelSnapshot } | { ok: false; error: string; status: 400 | 500 }> {
  const parsed = parseFunnelSnapshot(input);
  if (!parsed.ok) return { error: parsed.error, ok: false, status: 400 };
  const updatedAt = new Date();
  try {
    await getDatabase()
      .insert(adsFunnelSnapshots)
      .values({
        asOf: parsed.data.asOf,
        payload: parsed.data,
        updatedAt,
      })
      .onConflictDoUpdate({
        set: { payload: parsed.data, updatedAt },
        target: adsFunnelSnapshots.asOf,
      });
  } catch {
    return { error: "Unable to store the funnel snapshot. Check the database and migrations.", ok: false, status: 500 };
  }
  return {
    ok: true,
    snapshot: {
      asOf: parsed.data.asOf,
      payload: parsed.data,
      updatedAt: updatedAt.toISOString(),
    },
  };
}

export async function readFunnelSnapshot(asOf?: string): Promise<StoredFunnelSnapshot | null> {
  const db = getDatabase();
  if (asOf) {
    const [row] = await db.select().from(adsFunnelSnapshots).where(eq(adsFunnelSnapshots.asOf, asOf)).limit(1);
    if (!row) return null;
    const parsed = parseFunnelSnapshot(row.payload);
    if (!parsed.ok) return null;
    return { asOf: row.asOf, payload: parsed.data, updatedAt: row.updatedAt.toISOString() };
  }
  const [row] = await db.select().from(adsFunnelSnapshots).orderBy(desc(adsFunnelSnapshots.asOf)).limit(1);
  if (!row) return null;
  const parsed = parseFunnelSnapshot(row.payload);
  if (!parsed.ok) return null;
  return { asOf: row.asOf, payload: parsed.data, updatedAt: row.updatedAt.toISOString() };
}

export async function listFunnelSnapshotDates(): Promise<string[]> {
  const rows = await getDatabase()
    .select({ asOf: adsFunnelSnapshots.asOf })
    .from(adsFunnelSnapshots)
    .orderBy(desc(adsFunnelSnapshots.asOf));
  return rows.map((row) => row.asOf);
}
