import type { OutreachProspect, OutreachRow } from "./outreach.ts";
import { parseOutreachProspect } from "./outreach.ts";
import queueRows from "./outreach-queue.json" with { type: "json" };

let cached: OutreachProspect[] | null = null;

function readQueueRows(): OutreachRow[] {
  if (!Array.isArray(queueRows)) throw new Error("Outreach queue JSON must be an array");
  return queueRows as OutreachRow[];
}

/** Verified Shirtat SEO & gift-guide outreach queue (506 prospects). */
export function loadOutreachQueue(): OutreachProspect[] {
  if (cached) return cached;
  cached = readQueueRows().map(parseOutreachProspect);
  return cached;
}
