import { existsSync } from 'node:fs';
import { defineConfig } from 'drizzle-kit';

// Loaded by drizzle-kit, outside the Nest bootstrap that normally reads `.env`.
if (existsSync('.env')) {
  process.loadEnvFile();
}

export default defineConfig({
  dialect: 'postgresql',
  out: './drizzle',
  schema: './src/database/schema/index.ts',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
