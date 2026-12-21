import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

/**
 * Daily ads funnel snapshots pushed by the morning refresh routine.
 * Payload matches the canvas DATA contract (asOf, fx, window, meta, google, site, …).
 * This is an external snapshot store, not a tenboards demo fixture dump.
 */
export const adsFunnelSnapshots = pgTable("ads_funnel_snapshots", {
  asOf: text("as_of").primaryKey(),
  payload: jsonb("payload").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});
