import { Injectable, Logger } from '@nestjs/common';
import { HealthIndicatorService, type HealthIndicatorResult } from '@nestjs/terminus';

import { CacheKvService } from '../../core/cache/cache-kv.service.js';
import { HEALTH_UNREACHABLE_REASON, REDIS_HEALTH_TIMEOUT_MS } from './health.constants.js';

@Injectable()
export class RedisHealthIndicator {
  private readonly logger = new Logger(RedisHealthIndicator.name);

  constructor(
    private readonly health: HealthIndicatorService,
    private readonly kv: CacheKvService,
  ) {}

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    const indicator = this.health.check(key);

    if (!this.kv.isRedisEnabled) {
      return indicator.up({ configured: false });
    }

    const result = await indicator
      .attempt(async () => {
        try {
          await this.kv.ping();
        } catch (error: unknown) {
          this.logger.error(
            `Redis health check failed: ${error instanceof Error ? error.name : 'UnknownError'}`,
          );
          throw new Error(HEALTH_UNREACHABLE_REASON);
        }
      })
      .withTimeout(REDIS_HEALTH_TIMEOUT_MS);

    const status = result[key];
    return status?.status === 'up'
      ? indicator.up({ configured: true })
      : indicator.down({ configured: true, reason: HEALTH_UNREACHABLE_REASON });
  }
}
