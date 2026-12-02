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

    try {
      await this.cache.ping(HEALTH_TIMEOUT_MS);
      return indicator.up({ configured: true });
    } catch (error: unknown) {
      this.logger.debug(
        `Redis health check failed: ${error instanceof Error ? error.name : 'UnknownError'}`,
      );
      return indicator.down({ configured: true, reason: 'unreachable' });
    }
  }
}
