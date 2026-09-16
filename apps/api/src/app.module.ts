import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { HealthModule } from './api/health/health.module.js';
import { UsersModule } from './api/users/users.module.js';
import { appConfig } from './config/app.config.js';
import { CoreAuthModule } from './core/auth/auth.module.js';
import { CacheModule } from './core/cache/cache.module.js';
import { EmailModule } from './core/email/email.module.js';
import { StorageModule } from './core/storage/storage.module.js';
import { DatabaseModule } from './database/database.module.js';
import { BetterAuthModule } from './lib/better-auth/better-auth.module.js';
import { observeImports } from './lib/observe/observe.factory.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, load: [appConfig] }),
    ...observeImports,
    DatabaseModule,
    CacheModule,
    BetterAuthModule,
    CoreAuthModule,
    EmailModule,
    StorageModule,
    HealthModule,
    UsersModule,
  ],
})
export class AppModule {}
