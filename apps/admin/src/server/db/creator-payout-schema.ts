import { sql } from "drizzle-orm";
import { check, index, numeric, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** Owner-recorded designer payouts. Creators themselves stay in the storefront blob store. */
export const creatorPayout = pgTable(
  "creator_payout",
  {
    id: text("id").primaryKey(),
    creatorId: text("creator_id").notNull(),
    paidAt: text("paid_at").notNull(),
    amountUsd: numeric("amount_usd", { precision: 12, scale: 2 }).notNull(),
    method: text("method", { enum: ["bank", "other", "paypal", "wise"] }).notNull(),
    reference: text("reference").default("").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
    recordedBy: text("recorded_by"),
  },
  (table) => [
    check("creator_payout_amount_positive", sql`${table.amountUsd} > 0`),
    check("creator_payout_method", sql`${table.method} in ('bank', 'other', 'paypal', 'wise')`),
    index("creator_payout_creator_idx").on(table.creatorId, table.paidAt),
  ],
);
