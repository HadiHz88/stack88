CREATE TABLE "locks" (
	"key" text PRIMARY KEY,
	"owner" text NOT NULL,
	"fencing_token" bigint NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
