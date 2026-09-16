import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { $: new URL('./src', import.meta.url).pathname },
  },
  test: {
    include: ['src/**/*.spec.ts'],
    passWithNoTests: true,
    env: { VITE_API_URL: 'http://localhost:3000' },
  },
});
