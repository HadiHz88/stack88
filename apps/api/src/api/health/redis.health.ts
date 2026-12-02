import { Injectable, Logger } from '@nestjs/common';
import { HealthIndicatorService } from '@nestjs/terminus';

import { CacheHealthProbe } from '../../core/cache/cache-health.probe.js';

const HEALTH_TIMEOUT_MS = 2_000;

@Injectable()
export class RedisHealthIndicator {
  private readonly logger = new Logger(RedisHealthIndicator.name);

  constructor(
    private readonly health: HealthIndicatorService,
    private readonly cache: CacheHealthProbe,
  ) {}

  async isHealthy(key: string) {
    const indicator = this.health.check(key);

    if (!this.cache.isRedisConfigured) {
      return indicator.up({ configured: false });
    }

    const result = await indicator
      .attempt(async () => {
        try {
          await this.cache.ping();
        } catch (error: unknown) {
          this.logger.debug(
            `Redis health check failed: ${error instanceof Error ? error.name : 'UnknownError'}`,
          );
          throw new Error('unreachable');
        }
      })
      .withTimeout(HEALTH_TIMEOUT_MS);

    const status = result[key];
    return status?.status === 'up'
      ? indicator.up({ configured: true })
      : indicator.down({ configured: true, reason: 'unreachable' });
  }
}
