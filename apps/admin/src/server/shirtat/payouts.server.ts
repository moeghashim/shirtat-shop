import { getDatabase } from "@/server/db/client.server";
import { creatorPayout } from "@/server/db/creator-payout-schema";
import { runtimeEnvironment } from "@/server/runtime.server";

import { isRecordedPayoutMethod } from "../../../../../lib/creators/ledger.ts";
import { isMissingPayoutTable, isPayoutMethodConstraint } from "./payout-table";

export interface PayoutCopyInput {
  amount: string;
  creatorId: string;
  id: string;
  method: string;
  paidAt: string;
  recordedBy: string | null;
  reference: string;
}

function databaseConfigured(): boolean {
  const value = runtimeEnvironment().DATABASE_URL;
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "postgres:" || url.protocol === "postgresql:";
  } catch {
    return false;
  }
}

/** Writes the same payout the storefront saved. Skips when this app has no database. */
export async function copyCreatorPayout(
  input: PayoutCopyInput,
): Promise<"copied" | "failed" | "method-constraint" | "missing-table" | "skipped"> {
  if (!databaseConfigured()) return "skipped";
  if (!isRecordedPayoutMethod(input.method)) return "failed";
  const amount = Number(input.amount);
  if (!input.id || !input.creatorId || !Number.isFinite(amount) || amount <= 0) return "failed";
  try {
    await getDatabase()
      .insert(creatorPayout)
      .values({
        amountUsd: amount.toFixed(2),
        creatorId: input.creatorId,
        id: input.id,
        method: input.method,
        paidAt: input.paidAt,
        recordedAt: new Date(),
        recordedBy: input.recordedBy,
        reference: input.reference.slice(0, 500),
      })
      .onConflictDoNothing();
    return "copied";
  } catch (error) {
    if (isMissingPayoutTable(error)) return "missing-table";
    if (isPayoutMethodConstraint(error)) return "method-constraint";
    return "failed";
  }
}
