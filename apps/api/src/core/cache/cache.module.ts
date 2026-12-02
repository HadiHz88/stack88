import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { cacheConfig, type CacheConfig } from '../../config/configs/cache.config.js';
import { CacheHealthProbe } from './cache-health.probe.js';
import { CacheKvService } from './cache-kv.service.js';
import { CacheManagerHealthProbe } from './cache-manager-health.probe.js';
import { createCacheModuleOptions } from './cache.options.js';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(cacheConfig),
    NestCacheModule.registerAsync({
      imports: [ConfigModule.forFeature(cacheConfig)],
      inject: [cacheConfig.KEY],
      useFactory: (config: CacheConfig) => createCacheModuleOptions(config),
    }),
  ],
  providers: [CacheKvService, { provide: CacheHealthProbe, useClass: CacheManagerHealthProbe }],
  exports: [NestCacheModule, CacheHealthProbe, CacheKvService],
})
export class AppCacheModule {}
