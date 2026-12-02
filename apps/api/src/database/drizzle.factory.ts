import { Logger } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import type { databaseConfig } from '../config/configs/database.config.js';
import { relations } from './relations.js';

const CONNECT_TIMEOUT_MS = 5_000;
const STATEMENT_TIMEOUT_MS = 10_000;

const logger = new Logger('Drizzle');

export function createDrizzleDb(config: ConfigType<typeof databaseConfig>) {
  const pool = new Pool({
    connectionString: config.url,
    connectionTimeoutMillis: CONNECT_TIMEOUT_MS,
    statement_timeout: STATEMENT_TIMEOUT_MS,
  });

  // pg re-emits idle client failures on the pool; without a listener Node exits.
  pool.on('error', (error: Error) => {
    logger.error(`Idle database connection failed: ${error.name}`);
  });

  return drizzle({ client: pool, relations });
}

export type DrizzleDb = ReturnType<typeof createDrizzleDb>;
