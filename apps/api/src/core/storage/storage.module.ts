import { resolve } from 'node:path';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { LocalDisk, StorageModule as NestStorageModule, S3Disk } from '@nestjs/storage';

import { storageConfig } from '../../config/configs/storage.config.js';
import { StorageSignedController } from './storage.controller.js';

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(storageConfig),
    NestStorageModule.forRootAsync({
      imports: [ConfigModule.forFeature(storageConfig)],
      inject: [storageConfig.KEY],
      useFactory: (config: ConfigType<typeof storageConfig>) => {
        if (config.provider === 's3') {
          if (
            !config.s3.bucket ||
            !config.s3.region ||
            !config.s3.accessKeyId ||
            !config.s3.secretAccessKey
          ) {
            throw new Error('Missing required S3 storage configuration');
          }

          return {
            default: 'default',
            disks: {
              default: new S3Disk({
                bucket: config.s3.bucket,
                region: config.s3.region,
                endpoint: config.s3.endpoint,
                forcePathStyle: Boolean(config.s3.endpoint),
                credentials: {
                  accessKeyId: config.s3.accessKeyId,
                  secretAccessKey: config.s3.secretAccessKey,
                },
              }),
            },
          };
        }

        return {
          default: 'default',
          disks: {
            default: new LocalDisk({
              root: resolve(config.local.directory),
              signedUrls: {
                baseUrl: config.local.signedUrlBaseUrl,
                keys: [config.local.signedUrlKey],
              },
            }),
          },
        };
      },
    }),
  ],
  controllers: [StorageSignedController],
  exports: [NestStorageModule],
})
export class AppStorageModule {}
