import { S3Disk, type StorageModuleOptions } from '@nestjs/storage';

import type { StorageConfig } from '../../config/configs/storage.config.js';
import { DEFAULT_STORAGE_DISK } from './storage.constants.js';

export function createStorageModuleOptions(config: StorageConfig): StorageModuleOptions {
  return {
    default: DEFAULT_STORAGE_DISK,
    disks: {
      [DEFAULT_STORAGE_DISK]: new S3Disk({
        bucket: config.bucket,
        region: config.region,
        endpoint: config.endpoint,
        // S3-compatible stores (RustFS, MinIO, R2) answer on one host, not a host per bucket.
        forcePathStyle: config.endpoint !== undefined,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
      }),
    },
  };
}
