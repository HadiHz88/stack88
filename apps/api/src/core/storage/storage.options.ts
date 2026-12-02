import { resolve } from 'node:path';
import { LocalDisk, S3Disk, type StorageModuleOptions } from '@nestjs/storage';

import type { StorageConfig } from '../../config/configs/storage.config.js';
import { DEFAULT_STORAGE_DISK } from './storage.constants.js';

export function createStorageModuleOptions(config: StorageConfig): StorageModuleOptions {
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
      default: DEFAULT_STORAGE_DISK,
      disks: {
        [DEFAULT_STORAGE_DISK]: new S3Disk({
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
    default: DEFAULT_STORAGE_DISK,
    disks: {
      [DEFAULT_STORAGE_DISK]: new LocalDisk({
        root: resolve(config.local.directory),
        signedUrls: {
          baseUrl: config.local.signedUrlBaseUrl,
          keys: [config.local.signedUrlKey],
        },
      }),
    },
  };
}
