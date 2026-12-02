import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { DrizzleModule, getDrizzleToken } from '@nestjs/drizzle';
import { ThrottlerGuard, ThrottlerModule, ThrottlerStorageService } from '@nestjs/throttler';
import { AuthModule } from '@thallesp/nestjs-better-auth';

import { HealthModule } from './api/health/health.module.js';
import { UsersModule } from './api/users/users.module.js';
import { appConfig } from './config/app.config.js';
import { betterAuthConfig } from './config/better-auth.config.js';
import { databaseConfig } from './config/database.config.js';
import { AppCacheModule } from './core/cache/cache.module.js';
import { AppI18nModule } from './core/i18n/i18n.module.js';
import { MailComposer } from './core/mail/mail.composer.js';
import { AppMailModule } from './core/mail/mail.module.js';
import { AppStorageModule } from './core/storage/storage.module.js';
import { createDrizzleDb, type DrizzleDb } from './database/drizzle.factory.js';
import { createAuth } from './lib/better-auth/better-auth.factory.js';
import { observeImports } from './lib/observe/observe.factory.js';
import { createRedisSecondaryStorage } from './lib/redis/redis-secondary.storage.js';
import { RedisThrottlerStorage } from './lib/redis/redis-throttler.storage.js';
import { RedisConnection } from './lib/redis/redis.connection.js';
import { RedisModule } from './lib/redis/redis.module.js';

const JSON_BODY_LIMIT = '1mb';
const DEFAULT_THROTTLE_TTL_MS = 60_000;
const DEFAULT_THROTTLE_LIMIT = 100;

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [appConfig, betterAuthConfig, databaseConfig],
    }),
    ...observeImports,
    DrizzleModule.forRootAsync({
      inject: [databaseConfig.KEY],
      useFactory: (config: ConfigType<typeof databaseConfig>) => ({
        db: createDrizzleDb(config),
      }),
    }),
    RedisModule,
    AppCacheModule,
    AppI18nModule,
    AppMailModule,
    AppStorageModule,
    ThrottlerModule.forRootAsync({
      inject: [RedisConnection],
      useFactory: (redis: RedisConnection) => ({
        throttlers: [{ ttl: DEFAULT_THROTTLE_TTL_MS, limit: DEFAULT_THROTTLE_LIMIT }],
        ...(redis.client
          ? { storage: new RedisThrottlerStorage(redis, new ThrottlerStorageService()) }
          : {}),
      }),
    }),
    AuthModule.forRootAsync({
      inject: [getDrizzleToken(), RedisConnection, MailComposer, betterAuthConfig.KEY],
      useFactory: (
        db: DrizzleDb,
        redis: RedisConnection,
        mail: MailComposer,
        config: ConfigType<typeof betterAuthConfig>,
      ) => ({
        auth: createAuth({
          db,
          secondaryStorage: createRedisSecondaryStorage(redis),
          mail,
          secret: config.secret,
          baseURL: config.baseURL,
          trustedOrigins: config.trustedOrigins,
          describeRoutes: config.describeRoutes,
        }),
        disableTrustedOriginsCors: true,
        bodyParser: { json: { limit: JSON_BODY_LIMIT } },
      }),
    }),
    HealthModule,
    UsersModule,
  ],
  providers: [
    // Registered ahead of AuthModule's guard so anonymous floods are rate-limited
    // before spending a session lookup.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
