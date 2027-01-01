import { Logger } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

import type { DatabaseConfig } from '../config/configs/database.config.js';
import {
  DB_CONNECT_TIMEOUT_MS,
  DB_STATEMENT_TIMEOUT_MS,
  DRIZZLE_LOGGER_CONTEXT,
} from './database.constants.js';
import { relations } from './relations.js';

const logger = new Logger(DRIZZLE_LOGGER_CONTEXT);

export function createDrizzleDb(config: DatabaseConfig) {
  const pool = new Pool({
    connectionString: config.url,
    connectionTimeoutMillis: DB_CONNECT_TIMEOUT_MS,
    statement_timeout: DB_STATEMENT_TIMEOUT_MS,
  });

  // pg re-emits idle client failures on the pool; without a listener Node exits.
  pool.on('error', (error: Error) => {
    logger.error(`Idle database connection failed: ${error.name}`);
  });

  return drizzle({ client: pool, relations });
}
