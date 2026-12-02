import { Injectable, Logger } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { HealthIndicatorService } from '@nestjs/terminus';
import { sql } from 'drizzle-orm';

import type { DrizzleDb } from '../../database/drizzle.factory.js';

const HEALTH_TIMEOUT_MS = 3_000;

@Injectable()
export class DatabaseHealthIndicator {
  private readonly logger = new Logger(DatabaseHealthIndicator.name);

  constructor(
    private readonly health: HealthIndicatorService,
    @InjectDrizzle() private readonly db: DrizzleDb,
  ) {}

  isHealthy(key: string) {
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
          throw new Error('unreachable');
        }
      })
      .withTimeout(HEALTH_TIMEOUT_MS);
  }
}
