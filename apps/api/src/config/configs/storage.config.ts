import { createHmac } from 'node:crypto';
import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';
import { STORAGE_SIGNED_PATH, STORAGE_SIGNED_URL_HMAC_LABEL } from './storage.constants.js';

export const storageConfig = registerAs('storage', () => ({
  provider: env.STORAGE_PROVIDER,
  local: {
    directory: env.STORAGE_LOCAL_DIR,
    signedUrlBaseUrl: new URL(`/${STORAGE_SIGNED_PATH}`, env.BETTER_AUTH_URL).href,
    // Domain-separated HMAC key so local signed URLs need no extra env variable.
    signedUrlKey: createHmac('sha256', env.BETTER_AUTH_SECRET)
      .update(STORAGE_SIGNED_URL_HMAC_LABEL)
      .digest(),
  },
  s3: {
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    endpoint: env.S3_ENDPOINT,
  },
}));

export type StorageConfig = ConfigType<typeof storageConfig>;
