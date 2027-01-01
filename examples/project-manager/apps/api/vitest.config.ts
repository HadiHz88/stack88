import { defineConfig } from 'vitest/config';

// Set before any module loads, because config/env.ts validates the environment at import time.
const TEST_ENV = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/project_manager_test',
  BETTER_AUTH_SECRET: 'test-secret-with-at-least-32-characters-0000',
  API_PUBLIC_URL: 'http://localhost:3000',
  TRUSTED_ORIGINS: 'http://localhost:5174,tauri://localhost,project-manager://',
  S3_BUCKET: 'project-manager',
  S3_REGION: 'us-east-1',
  S3_ACCESS_KEY_ID: 'test',
  S3_SECRET_ACCESS_KEY: 'test',
  S3_ENDPOINT: 'http://localhost:9000',
  EMAIL_PROVIDER: 'log',
  CACHE_PROVIDER: 'memory',
};

// The services `pnpm services:up` starts, with the credentials compose.yaml gives them.
const SERVICES_ENV = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/project_manager_integration',
  S3_ACCESS_KEY_ID: 'project-manager-dev',
  S3_SECRET_ACCESS_KEY: 'project-manager-dev-secret-key',
  CACHE_PROVIDER: 'redis',
  REDIS_URL: 'redis://localhost:6379',
};

export default defineConfig({
  test: {
    env: TEST_ENV,
    restoreMocks: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.spec.ts'],
          exclude: ['src/**/*.e2e.spec.ts', 'src/**/*.integration.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'e2e',
          include: ['src/**/*.e2e.spec.ts'],
          // Each file migrates a fresh PGlite and compiles AppModule: several seconds on CI runners.
          hookTimeout: 30_000,
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['src/**/*.integration.spec.ts'],
          env: SERVICES_ENV,
          hookTimeout: 60_000,
          testTimeout: 30_000,
        },
      },
    ],
  },
});
