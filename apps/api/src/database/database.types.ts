import type { createDrizzleDb } from './drizzle.factory.js';

export type DrizzleDb = ReturnType<typeof createDrizzleDb>;
