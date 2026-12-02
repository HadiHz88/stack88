import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { AuthModule } from '@thallesp/nestjs-better-auth';

import { HealthModule } from './api/health/health.module.js';
import { UsersModule } from './api/users/users.module.js';
import { appConfig } from './config/app.config.js';
import { betterAuthConfig } from './config/better-auth.config.js';
import { CacheModule } from './core/cache/cache.module.js';
import { CacheService } from './core/cache/cache.service.js';
import { EmailModule } from './core/email/email.module.js';
import { StorageModule } from './core/storage/storage.module.js';
import { DatabaseModule } from './database/database.module.js';
import { DatabaseService } from './database/database.service.js';
import { createAuth } from './lib/better-auth/better-auth.factory.js';
import { observeImports } from './lib/observe/observe.factory.js';

const JSON_BODY_LIMIT = '1mb';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [appConfig, betterAuthConfig],
    }),
    ...observeImports,
    DatabaseModule,
    CacheModule,
    AuthModule.forRootAsync({
      inject: [DatabaseService, CacheService, betterAuthConfig.KEY],
      useFactory: (
        database: DatabaseService,
        cache: CacheService,
        config: ConfigType<typeof betterAuthConfig>,
      ) => ({
        auth: createAuth({
          db: database.db,
          cache,
          secret: config.secret,
          baseURL: config.baseURL,
          trustedOrigins: config.trustedOrigins,
          describeRoutes: config.describeRoutes,
        }),
        disableTrustedOriginsCors: true,
        bodyParser: { json: { limit: JSON_BODY_LIMIT } },
      }),
    }),
    EmailModule,
    StorageModule,
    HealthModule,
    UsersModule,
  ],
})
export class AppModule {}
