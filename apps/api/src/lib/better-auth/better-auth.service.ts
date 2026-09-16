import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';

import { betterAuthConfig } from '../../config/better-auth.config.js';
import { CacheService } from '../../core/cache/cache.service.js';
import { DatabaseService } from '../../database/database.service.js';
import { createAuth, type Auth } from './better-auth.factory.js';

@Injectable()
export class BetterAuthService {
  readonly instance: Auth;

  constructor(
    database: DatabaseService,
    cache: CacheService,
    @Inject(betterAuthConfig.KEY) config: ConfigType<typeof betterAuthConfig>,
  ) {
    this.instance = createAuth({
      db: database.db,
      cache,
      secret: config.secret,
      baseURL: config.baseURL,
      trustedOrigins: config.trustedOrigins,
      describeRoutes: config.describeRoutes,
    });
  }

  getSession(headers: Headers) {
    return this.instance.api.getSession({ headers });
  }
}
