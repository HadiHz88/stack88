import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.spec.{ts,tsx}'],
    exclude: ['src/**/*.gate.spec.ts'],
  },
});
