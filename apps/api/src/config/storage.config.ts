import { registerAs } from '@nestjs/config';

import { env } from './env.js';

const LOCAL_PATH = '/storage';

const LOCAL_UPLOAD_PATH = '/storage/upload';

export const storageConfig = registerAs('storage', () => ({
  provider: env.STORAGE_PROVIDER,
  local: {
    directory: env.STORAGE_LOCAL_DIR,
    path: LOCAL_PATH,
    uploadPath: LOCAL_UPLOAD_PATH,
    // The local provider both receives and serves objects off this API, so its
    // URLs are built from the origin the API is reachable on.
    baseUrl: new URL(LOCAL_PATH, env.BETTER_AUTH_URL).href,
    uploadUrl: new URL(LOCAL_UPLOAD_PATH, env.BETTER_AUTH_URL).href,
  },
  s3: {
    bucket: env.S3_BUCKET,
    region: env.S3_REGION,
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    endpoint: env.S3_ENDPOINT,
  },
}));
