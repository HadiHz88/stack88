import type { createDrizzleDb } from './drizzle.factory.js';
import type { users } from './schema/users.js';

export type DrizzleDb = ReturnType<typeof createDrizzleDb>;

export type UserRecord = typeof users.$inferSelect;
