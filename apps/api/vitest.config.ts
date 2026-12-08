import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.spec.ts'],
          exclude: ['src/**/*.integration.spec.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'integration',
          include: ['src/**/*.integration.spec.ts'],
          // Booting AppModule against real Postgres, Redis and RustFS outlasts the 10s default.
          hookTimeout: 60_000,
          testTimeout: 30_000,
        },
      },
    ],
  },
});
