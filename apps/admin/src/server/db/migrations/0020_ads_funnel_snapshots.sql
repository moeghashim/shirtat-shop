CREATE TABLE "ads_funnel_snapshots" (
	"as_of" text PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);
