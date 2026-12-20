export type OutreachStatus = "failed" | "queued" | "sent";

export interface OutreachProspect {
  agentmailMessageId: string | null;
  agentmailThreadId: string | null;
  batchNumber: number;
  category: string;
  contactEmail: string;
  contactSourceUrl: string;
  domain: string;
  notes: string | null;
  pitchAngle: string;
  positionInBatch: number;
  recommendedShirtatUrl: string;
  sentAt: string | null;
  siteName: string;
  status: OutreachStatus;
  targetUrl: string;
}

export interface OutreachSummary {
  batchesRemaining: number;
  queued: number;
  sent: number;
  total: number;
}

export interface OutreachFilter {
  batch?: "all" | number;
  category?: string;
  query?: string;
  status?: "all" | OutreachStatus;
}

export interface OutreachRow {
  agentmailMessageId: string | null;
  agentmailThreadId: string | null;
  batchNumber: number;
  category: string;
  contactEmail: string;
  contactSourceUrl: string;
  domain: string;
  notes: string | null;
  pitchAngle: string;
  positionInBatch: number;
  recommendedShirtatUrl: string;
  sentAt: string | null;
  siteName: string;
  status: string;
  targetUrl: string;
}

const STATUSES = new Set<OutreachStatus>(["failed", "queued", "sent"]);

function isOutreachStatus(value: string): value is OutreachStatus {
  return STATUSES.has(value as OutreachStatus);
}

export function parseOutreachProspect(row: OutreachRow, index: number): OutreachProspect {
  if (!isOutreachStatus(row.status)) {
    throw new Error(`Outreach queue row ${index + 1} has unknown status ${row.status}`);
  }
  return {
    agentmailMessageId: row.agentmailMessageId,
    agentmailThreadId: row.agentmailThreadId,
    batchNumber: row.batchNumber,
    category: row.category,
    contactEmail: row.contactEmail,
    contactSourceUrl: row.contactSourceUrl,
    domain: row.domain,
    notes: row.notes,
    pitchAngle: row.pitchAngle,
    positionInBatch: row.positionInBatch,
    recommendedShirtatUrl: row.recommendedShirtatUrl,
    sentAt: row.sentAt,
    siteName: row.siteName,
    status: row.status,
    targetUrl: row.targetUrl,
  };
}

export function outreachSummary(prospects: readonly OutreachProspect[]): OutreachSummary {
  let queued = 0;
  let sent = 0;
  const remaining = new Set<number>();
  for (const prospect of prospects) {
    if (prospect.status === "queued") {
      queued += 1;
      remaining.add(prospect.batchNumber);
    } else if (prospect.status === "sent") {
      sent += 1;
    }
  }
  return {
    batchesRemaining: remaining.size,
    queued,
    sent,
    total: prospects.length,
  };
}

export function outreachCategories(prospects: readonly OutreachProspect[]): string[] {
  return [...new Set(prospects.map((prospect) => prospect.category))].sort((a, b) => a.localeCompare(b));
}

export function outreachBatchNumbers(prospects: readonly OutreachProspect[]): number[] {
  return [...new Set(prospects.map((prospect) => prospect.batchNumber))].sort((a, b) => a - b);
}

export function filterOutreachQueue(
  prospects: readonly OutreachProspect[],
  filter: OutreachFilter,
): OutreachProspect[] {
  const query = filter.query?.trim().toLowerCase() ?? "";
  return prospects.filter((prospect) => {
    if (filter.status && filter.status !== "all" && prospect.status !== filter.status) return false;
    if (filter.category && filter.category !== "all" && prospect.category !== filter.category) return false;
    if (filter.batch !== undefined && filter.batch !== "all" && prospect.batchNumber !== filter.batch) return false;
    if (!query) return true;
    return (
      prospect.siteName.toLowerCase().includes(query) ||
      prospect.domain.toLowerCase().includes(query) ||
      prospect.contactEmail.toLowerCase().includes(query) ||
      prospect.pitchAngle.toLowerCase().includes(query)
    );
  });
}

export function shirtatPath(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "shirtat.co" || parsed.hostname === "www.shirtat.co") {
      return `${parsed.pathname}${parsed.search}` || "/";
    }
  } catch {
    // Keep the raw value when the URL is not absolute.
  }
  return url;
}

export function outreachProspectId(prospect: OutreachProspect): string {
  return `${prospect.batchNumber}-${prospect.positionInBatch}-${prospect.domain}`;
}
