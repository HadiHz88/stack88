import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AuthConfigModule } from './api/auth-config/auth-config.module.js';
import { CategoriesModule } from './api/categories/categories.module.js';
import { HealthModule } from './api/health/health.module.js';
import { PostsModule } from './api/posts/posts.module.js';
import { UsersModule } from './api/users/users.module.js';
import { DEFAULT_THROTTLE_LIMIT, DEFAULT_THROTTLE_TTL_MS } from './app.constants.js';
import { appConfig } from './config/configs/app.config.js';
import { AppAuthModule } from './core/auth/auth.module.js';
import { AppCacheModule } from './core/cache/cache.module.js';
import { AppI18nModule } from './core/i18n/i18n.module.js';
import { AppLocksModule } from './core/locks/locks.module.js';
import { AppMailModule } from './core/mail/mail.module.js';
import { AppOutboxModule } from './core/outbox/outbox.module.js';
import { AppStorageModule } from './core/storage/storage.module.js';
import { DatabaseModule } from './database/database.module.js';
import { observeImports } from './lib/observe/observe.setup.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [appConfig],
    }),
    ...observeImports,
    DatabaseModule,
    AppLocksModule,
    AppOutboxModule,
    AppCacheModule,
    AppI18nModule,
    AppMailModule,
    AppStorageModule,
    ThrottlerModule.forRoot([{ ttl: DEFAULT_THROTTLE_TTL_MS, limit: DEFAULT_THROTTLE_LIMIT }]),
    ScheduleModule.forRoot(),
    AppAuthModule,
    AuthConfigModule,
    HealthModule,
    UsersModule,
    CategoriesModule,
    PostsModule,
  ],
  providers: [
    // Registered ahead of AuthModule's guard so anonymous floods are rate-limited
    // before spending a session lookup.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
