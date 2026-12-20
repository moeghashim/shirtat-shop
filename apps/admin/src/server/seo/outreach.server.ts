import { type OutreachProspect, type OutreachRow, parseOutreachProspect } from "./outreach.ts";
import { readFileSync } from "node:fs";

let cached: OutreachProspect[] | null = null;

function readQueueRows(): OutreachRow[] {
  const raw = readFileSync(new URL("./outreach-queue.json", import.meta.url), "utf8");
  const rows = JSON.parse(raw) as OutreachRow[];
  if (!Array.isArray(rows)) throw new Error("Outreach queue JSON must be an array");
  return rows;
}

/** Verified Shirtat SEO & gift-guide outreach queue (506 prospects). */
export function loadOutreachQueue(): OutreachProspect[] {
  if (cached) return cached;
  cached = readQueueRows().map(parseOutreachProspect);
  return cached;
}
