import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { cacheConfig, type CacheConfig } from '../../config/configs/cache.config.js';
import { CacheKvService } from './cache-kv.service.js';
import { createCacheModuleOptions } from './cache.options.js';

@Global()
@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule.forFeature(cacheConfig)],
      inject: [cacheConfig.KEY],
      useFactory: (config: CacheConfig) => createCacheModuleOptions(config),
    }),
  ],
  providers: [CacheKvService],
  exports: [NestCacheModule, CacheKvService],
})
export class AppCacheModule {}
