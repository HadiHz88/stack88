import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.{ts,tsx}'],
    exclude: ['src/**/*.gate.spec.ts'],
    // A generator's first plan loads the TypeScript compiler and Prettier over the whole
    // workspace: under a second here, about five on a CI runner.
    testTimeout: 30_000,
  },
});
