import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { HealthIndicatorService, type HealthIndicatorResult } from '@nestjs/terminus';
import { sql } from 'drizzle-orm';

import type { DrizzleDb } from '../../database/database.types.js';
import { DATABASE_HEALTH_TIMEOUT_MS, HEALTH_UNREACHABLE_REASON } from './health.constants.js';

@Injectable()
export class DatabaseHealthIndicator {
  private readonly logger = new Logger(DatabaseHealthIndicator.name);

  constructor(
    private readonly health: HealthIndicatorService,
    @InjectDrizzle() private readonly db: DrizzleDb,
  ) {}

  isHealthy(key: string): Promise<HealthIndicatorResult> {
    return this.health
      .check(key)
      .attempt(async () => {
        try {
          await this.db.execute(sql`select 1`);
        } catch (error: unknown) {
          // Terminus copies thrown error messages into the public 503 payload;
          // keep driver/host details in logs only.
          this.logger.error(
            `Database health check failed: ${error instanceof Error ? error.name : 'UnknownError'}`,
          );
          throw new Error(HEALTH_UNREACHABLE_REASON);
        }
      })
      .withTimeout(DATABASE_HEALTH_TIMEOUT_MS);
  }
}
