ALTER TABLE "posts" ADD COLUMN "cover_key" text;--> statement-breakpoint
ALTER TABLE "posts" ADD COLUMN "cover_alt" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_key_key" UNIQUE("cover_key");