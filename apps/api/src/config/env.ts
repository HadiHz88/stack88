import { existsSync } from 'node:fs';

import { parseEnv } from './env.schema.js';

if (process.env['NODE_ENV'] !== 'production' && existsSync('.env')) {
  process.loadEnvFile();
}

export const env = parseEnv(process.env);

export const isProduction = env.NODE_ENV === 'production';
