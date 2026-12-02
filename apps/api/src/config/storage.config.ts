import { registerAs } from '@nestjs/config';

import { env } from './env.js';

export const storageConfig = registerAs('storage', () => ({
  provider: env.STORAGE_PROVIDER,
  local: {
    directory: env.STORAGE_LOCAL_DIR,
  },
  s3: {
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    endpoint: env.S3_ENDPOINT,
  },
}));
