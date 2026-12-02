import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';

import { relations } from './relations.js';

export function createDrizzleDb(pool: Pool) {
  return drizzle({ client: pool, relations });
}

export type DrizzleDb = ReturnType<typeof createDrizzleDb>;
