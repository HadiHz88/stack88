import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageModule as NestStorageModule } from '@nestjs/storage';

import { storageConfig, type StorageConfig } from '../../config/configs/storage.config.js';
import { createStorageModuleOptions } from './storage.options.js';

@Global()
@Module({
  imports: [
    NestStorageModule.forRootAsync({
      imports: [ConfigModule.forFeature(storageConfig)],
      inject: [storageConfig.KEY],
      useFactory: (config: StorageConfig) => createStorageModuleOptions(config),
    }),
  ],
  exports: [NestStorageModule],
})
export class AppStorageModule {}
