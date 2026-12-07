ALTER TABLE "creator_payout" DROP CONSTRAINT "creator_payout_method";
--> statement-breakpoint
ALTER TABLE "creator_payout" ADD CONSTRAINT "creator_payout_method" CHECK ("method" IN ('bank', 'other', 'paypal', 'wise'));
