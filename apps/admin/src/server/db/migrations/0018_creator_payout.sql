CREATE TABLE "creator_payout" (
	"id" text PRIMARY KEY NOT NULL,
	"creator_id" text NOT NULL,
	"paid_at" text NOT NULL,
	"amount_usd" numeric(12, 2) NOT NULL,
	"method" text NOT NULL,
	"reference" text DEFAULT '' NOT NULL,
	"recorded_at" timestamp with time zone NOT NULL,
	"recorded_by" text,
	CONSTRAINT "creator_payout_amount_positive" CHECK ("creator_payout"."amount_usd" > 0),
	CONSTRAINT "creator_payout_method" CHECK ("creator_payout"."method" IN ('paypal', 'wise'))
);
--> statement-breakpoint
CREATE INDEX "creator_payout_creator_idx" ON "creator_payout" USING btree ("creator_id","paid_at");
