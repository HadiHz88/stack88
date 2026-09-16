import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';

import * as schema from './schema/index.js';

export function createDrizzleDb(pool: Pool) {
  return drizzle({ client: pool, schema });
}

export type DrizzleDb = ReturnType<typeof createDrizzleDb>;
