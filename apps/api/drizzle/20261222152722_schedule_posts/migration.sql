ALTER TABLE "posts" ADD COLUMN "publish_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "posts_publish_at_idx" ON "posts" ("publish_at") WHERE ("publish_at" is not null);