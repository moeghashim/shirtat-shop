import { selectSource } from "../../data/source-config.ts";
import { runtimeEnvironment } from "../../runtime.server.ts";
import { SAMPLE_FUNNEL_SNAPSHOT } from "./sample.ts";
import type { FunnelSnapshot } from "./schema.ts";
import { listFunnelSnapshotDates, readFunnelSnapshot } from "./store.server.ts";

export type FunnelDashboardMode = "empty" | "live" | "sample";

export interface FunnelDashboard {
  asOf: string | null;
  availableDates: string[];
  mode: FunnelDashboardMode;
  snapshot: FunnelSnapshot | null;
  updatedAt: string | null;
}

function envRecord(): Record<string, string | undefined> {
  return runtimeEnvironment() as unknown as Record<string, string | undefined>;
}

/**
 * Owner dashboard read. Production never invents numbers: missing snapshots stay empty.
 * Local demo (no DB) and explicit sample mode show the labelled canvas sample.
 */
export async function readFunnelDashboard(asOf?: string): Promise<FunnelDashboard> {
  const source = selectSource(runtimeEnvironment());
  if (source === "demo") {
    const sampleAsOf = SAMPLE_FUNNEL_SNAPSHOT.asOf;
    return {
      asOf: sampleAsOf,
      availableDates: [sampleAsOf],
      mode: "sample",
      snapshot: SAMPLE_FUNNEL_SNAPSHOT,
      updatedAt: null,
    };
  }

  try {
    const availableDates = await listFunnelSnapshotDates();
    const stored = await readFunnelSnapshot(asOf);
    if (!stored) {
      return { asOf: null, availableDates, mode: "empty", snapshot: null, updatedAt: null };
    }
    return {
      asOf: stored.asOf,
      availableDates,
      mode: "live",
      snapshot: stored.payload,
      updatedAt: stored.updatedAt,
    };
  } catch {
    if (envRecord().VERCEL) {
      return { asOf: null, availableDates: [], mode: "empty", snapshot: null, updatedAt: null };
    }
    const sampleAsOf = SAMPLE_FUNNEL_SNAPSHOT.asOf;
    return {
      asOf: sampleAsOf,
      availableDates: [sampleAsOf],
      mode: "sample",
      snapshot: SAMPLE_FUNNEL_SNAPSHOT,
      updatedAt: null,
    };
  }
}
