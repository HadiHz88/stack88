import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fromPg, PostgresOutboxStore } from '@nestjs/outbox/postgres';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';
import { z } from 'zod';

import { DB_CONNECT_TIMEOUT_MS } from './database.constants.js';

if (process.env['NODE_ENV'] !== 'production' && existsSync('.env')) {
  process.loadEnvFile();
}

const migrateEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, { error: 'DATABASE_URL is required to run migrations' }),
});

async function runMigrations(): Promise<void> {
  const { DATABASE_URL } = migrateEnvSchema.parse(process.env);
  const pool = new Pool({
    connectionString: DATABASE_URL,
    connectionTimeoutMillis: DB_CONNECT_TIMEOUT_MS,
  });

  pool.on('error', (error) => {
    console.error('Migration pool error:', error);
  });

  try {
    const db = drizzle({ client: pool });
    await migrate(db, { migrationsFolder: resolve(import.meta.dirname, '../../drizzle') });
    // The outbox keeps its own schema, and in production the API refuses to start while it is behind.
    await new PostgresOutboxStore({ executor: fromPg(pool) }).migrate();
  } finally {
    await pool.end();
  }
}

try {
  await runMigrations();
} catch (error: unknown) {
  console.error('Migration failed:', error);
  process.exit(1);
}
