import { bigint, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

// One row per lock, kept after a release so its fencing token never goes back.
export const locks = pgTable('locks', {
  key: text('key').primaryKey(),
  owner: text('owner').notNull(),
  fencingToken: bigint('fencing_token', { mode: 'number' }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
