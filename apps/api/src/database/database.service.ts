import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { Pool } from 'pg';

import { databaseConfig } from '../config/database.config.js';
import { createDrizzleDb, type DrizzleDb } from './drizzle.factory.js';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  readonly db: DrizzleDb;

  constructor(@Inject(databaseConfig.KEY) config: ConfigType<typeof databaseConfig>) {
    this.pool = new Pool({ connectionString: config.url });
    this.db = createDrizzleDb(this.pool);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
