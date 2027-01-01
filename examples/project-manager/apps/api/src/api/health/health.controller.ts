import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, type HealthCheckResult } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';

import { AllowAnonymous } from '../../core/auth/auth.decorators.js';
import { DatabaseHealthIndicator } from './database.health-indicator.js';
import { HEALTH_INDICATOR_KEYS } from './health.constants.js';
import { RedisHealthIndicator } from './redis.health-indicator.js';

@Controller({ path: 'health', version: VERSION_NEUTRAL })
@AllowAnonymous()
@SkipThrottle()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly database: DatabaseHealthIndicator,
    private readonly redis: RedisHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({
    summary: 'Readiness probe',
    description: 'Checks database connectivity and Redis connectivity when configured.',
  })
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.database.isHealthy(HEALTH_INDICATOR_KEYS.DATABASE),
      () => this.redis.isHealthy(HEALTH_INDICATOR_KEYS.REDIS),
    ]);
  }

  @Get('live')
  @HealthCheck()
  @ApiOperation({
    summary: 'Liveness probe',
    description: 'Answers without touching external backing services.',
  })
  live(): Promise<HealthCheckResult> {
    return this.health.check([]);
  }
}
