import { existsSync } from 'node:fs';

import { parseEnv } from './env.utils.js';

const nodeEnv = process.env['NODE_ENV'];

// Tests take their environment from vitest.config.ts alone, whatever a local .env holds.
if (nodeEnv !== 'production' && nodeEnv !== 'test' && existsSync('.env')) {
  process.loadEnvFile();
}

export const env = parseEnv(process.env);

export const isProduction = env.NODE_ENV === 'production';

export const apiDocsEnabled = env.API_DOCS ?? !isProduction;
