import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';

import { storageConfig } from '../../config/storage.config.js';
import { S3Service } from '../../lib/s3/s3.service.js';
import { LocalStorageService } from './local-storage.service.js';
import { StorageService } from './storage.service.js';

function createStorageService(config: ConfigType<typeof storageConfig>): StorageService {
  if (config.provider === 'local') {
    return new LocalStorageService({
      directory: config.local.directory,
      baseUrl: config.local.baseUrl,
      uploadUrl: config.local.uploadUrl,
    });
  }

  const { bucket, region, accessKeyId, secretAccessKey, endpoint } = config.s3;

  // The environment schema already refuses this combination; the check is what
  // narrows the optional variables for the compiler.
  if (
    bucket === undefined ||
    region === undefined ||
    accessKeyId === undefined ||
    secretAccessKey === undefined
  ) {
    throw new Error('STORAGE_PROVIDER is "s3" but the S3 credentials are incomplete');
  }

  return new S3Service({ bucket, region, accessKeyId, secretAccessKey, endpoint });
}

@Global()
@Module({
  imports: [ConfigModule.forFeature(storageConfig)],
  providers: [
    {
      provide: StorageService,
      inject: [storageConfig.KEY],
      useFactory: createStorageService,
    },
  ],
  exports: [StorageService],
})
export class StorageModule {}
