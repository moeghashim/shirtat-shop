function walk(error: unknown, match: (record: { code?: unknown; message?: unknown }) => boolean): boolean {
  const seen = new Set<unknown>();
  let current: unknown = error;
  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    const record = current as { cause?: unknown; code?: unknown; message?: unknown };
    if (match(record)) return true;
    current = record.cause;
  }
  return false;
}

export function isMissingPayoutTable(error: unknown): boolean {
  return walk(
    error,
    (record) =>
      record.code === "42P01" ||
      (typeof record.message === "string" &&
        record.message.includes("creator_payout") &&
        record.message.includes("does not exist")),
  );
}

/** The method check from migration 0018 rejects bank and other until 0019 runs. */
export function isPayoutMethodConstraint(error: unknown): boolean {
  return walk(error, (record) => record.code === "23514");
}
