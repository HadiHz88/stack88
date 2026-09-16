import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { betterAuthConfig } from '../../config/better-auth.config.js';
import { CacheModule } from '../../core/cache/cache.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { BetterAuthService } from './better-auth.service.js';

@Global()
@Module({
  imports: [ConfigModule.forFeature(betterAuthConfig), CacheModule, DatabaseModule],
  providers: [BetterAuthService],
  exports: [BetterAuthService],
})
export class BetterAuthModule {}
