import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';

export const databaseConfig = registerAs('database', () => ({
  url: env.DATABASE_URL,
}));

export type DatabaseConfig = ConfigType<typeof databaseConfig>;
